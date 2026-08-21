/**
 * Fetches products from Shopify via GraphQL Admin API.
 */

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
          }
        }
      }
    }
  `;

  const response = await admin.graphql(query, {
    variables: { cursor }
  });

  const responseJson = await response.json();
  
  if (responseJson.errors) {
    throw new Error(`GraphQL Error: ${JSON.stringify(responseJson.errors)}`);
  }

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
  // Ensure the ID is a global ID (which GraphQL requires). 
  // Webhooks usually send just the numeric ID.
  let gid = productId;
  if (!gid.toString().includes("gid://")) {
    gid = `gid://shopify/Product/${productId}`;
  }

  const query = `
    query getProduct($id: ID!) {
      product(id: $id) {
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
      }
    }
  `;

  const response = await admin.graphql(query, {
    variables: { id: gid }
  });

  const responseJson = await response.json();
  
  if (responseJson.errors) {
    throw new Error(`GraphQL Error: ${JSON.stringify(responseJson.errors)}`);
  }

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
        }
      }
    }
  `;

  const response = await admin.graphql(query, {
    variables: { id: gid }
  });

  const responseJson = await response.json();
  
  if (responseJson.errors) {
    throw new Error(`GraphQL Error: ${JSON.stringify(responseJson.errors)}`);
  }

  return responseJson.data.productVariant?.product;
}
