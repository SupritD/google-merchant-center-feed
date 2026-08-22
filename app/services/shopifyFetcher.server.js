/**
 * Fetches products from Shopify via GraphQL Admin API.
 */

async function fetchWithRetry(admin, query, variables, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    const response = await admin.graphql(query, { variables });
    const responseJson = await response.json();
    
    if (responseJson.errors && responseJson.errors.some(e => e.extensions?.code === 'THROTTLED')) {
      const waitTime = Math.pow(2, i) * 1000 + Math.random() * 1000;
      console.warn(`[Shopify API] Throttled. Retrying in ${Math.round(waitTime)}ms...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      continue;
    }
    
    if (responseJson.extensions?.cost?.throttleStatus) {
      const { currentlyAvailable, restoreRate } = responseJson.extensions.cost.throttleStatus;
      if (currentlyAvailable < 200) {
        const waitTime = Math.ceil((200 - currentlyAvailable) / restoreRate) * 1000;
        console.warn(`[Shopify API] Cost limit approaching (${currentlyAvailable} left). Sleeping for ${waitTime}ms...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }

    if (responseJson.errors) {
      throw new Error(`GraphQL Error: ${JSON.stringify(responseJson.errors)}`);
    }

    return responseJson;
  }
  throw new Error("Max retries exceeded for Shopify API requests.");
}

const PRODUCT_FRAGMENT = `
  id
  title
  handle
  vendor
  descriptionHtml
  featuredImage {
    url
  }
  seo {
    title
    description
  }
  status
  variants(first: 10) {
    edges {
      node {
        id
        title
        sku
        barcode
        price
        compareAtPrice
        inventoryQuantity
        inventoryPolicy
        image {
          url
        }
      }
    }
  }
`;

export async function fetchShopifyProducts(admin, cursor = null) {
  const query = `
    query getProducts($cursor: String) {
      products(first: 50, after: $cursor) {
        pageInfo {
          hasNextPage
          endCursor
        }
        edges {
          node {
            ${PRODUCT_FRAGMENT}
          }
        }
      }
    }
  `;

  const responseJson = await fetchWithRetry(admin, query, { cursor });

  const data = responseJson.data.products;
  
  const products = data.edges.map(edge => edge.node);
  const hasNextPage = data.pageInfo.hasNextPage;
  const endCursor = data.pageInfo.endCursor;

  return {
    products,
    hasNextPage,
    endCursor
  };
}

export async function fetchSingleShopifyProduct(admin, productId) {
  let gid = productId;
  if (!gid.toString().includes("gid://")) {
    gid = `gid://shopify/Product/${productId}`;
  }

  const query = `
    query getProduct($id: ID!) {
      product(id: $id) {
        ${PRODUCT_FRAGMENT}
      }
    }
  `;

  const responseJson = await fetchWithRetry(admin, query, { id: gid });

  return responseJson.data.product;
}

export async function fetchShopifyProductByVariantId(admin, variantId) {
  let gid = variantId;
  if (!gid.toString().includes("gid://")) {
    gid = `gid://shopify/ProductVariant/${variantId}`;
  }

  const query = `
    query getVariant($id: ID!) {
      productVariant(id: $id) {
        product {
          ${PRODUCT_FRAGMENT}
        }
      }
    }
  `;

  const responseJson = await fetchWithRetry(admin, query, { id: gid });

  return responseJson.data.productVariant?.product;
}

