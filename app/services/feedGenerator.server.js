/**
 * Maps a Shopify Product/Variant to the exact Google Merchant Center JSON structure.
 * 
 * Target Attributes:
 * id, title, description, availability, availability_date, expiration_date, 
 * link, mobile_link, image_link, price, sale_price, sale_price_effective_date, 
 * identifier_exists, gtin, mpn, brand
 */

export function generateGoogleFeedItem(shopifyProduct, shopifyVariant, shopDomain, currency, settings) {
  // 1. IDs and Basic Info
  const id = shopifyVariant.id.split('/').pop(); // Extract numeric ID from global ID
  
  // Title mapping
  let baseTitle = shopifyProduct.title;
  if (settings?.titlePreference === 'seoTitle' && shopifyProduct.seo?.title) {
    baseTitle = shopifyProduct.seo.title;
  }
  const title = shopifyVariant.title !== 'Default Title' 
    ? `${baseTitle} - ${shopifyVariant.title}` 
    : baseTitle;

  // Description mapping
  let description = shopifyProduct.descriptionHtml || shopifyProduct.title;
  if (settings?.descPreference === 'seoDescription' && shopifyProduct.seo?.description) {
    description = shopifyProduct.seo.description;
  }
  
  // Strip HTML tags to prevent malformed truncations
  description = description.replace(/<[^>]*>?/gm, '');
  
  // 2. Availability
  const inventoryQuantity = shopifyVariant.inventoryQuantity || 0;
  let availability = 'out_of_stock';
  if (inventoryQuantity > 0 || shopifyVariant.inventoryPolicy === 'CONTINUE') {
    availability = 'in_stock';
  }

  // 3. Links
  const link = `https://${shopDomain}/products/${shopifyProduct.handle}?variant=${id}`;
  const imageLink = shopifyVariant.image?.url || shopifyProduct.featuredImage?.url || '';

  // 4. Pricing
  const priceAmount = shopifyVariant.price;
  const compareAtPrice = shopifyVariant.compareAtPrice;
  
  let price = `${priceAmount} ${currency}`;
  let salePrice = null;

  // If there is a compare at price that is greater than the current price, 
  // Google requires 'price' to be the original, and 'sale_price' to be the discounted price.
  if (compareAtPrice && Math.round(parseFloat(compareAtPrice) * 100) > Math.round(parseFloat(priceAmount) * 100)) {
    price = `${compareAtPrice} ${currency}`;
    salePrice = `${priceAmount} ${currency}`;
  }

  // 5. Identifiers
  const gtin = shopifyVariant.barcode || '';
  const mpn = shopifyVariant.sku || '';
  const brand = shopifyProduct.vendor || shopDomain;

  let identifierExists = false;
  if (gtin || mpn) {
    identifierExists = true;
  }

  const item = {
    offerId: id, // Google uses offerId as the unique identifier
    title: title.substring(0, 150),
    description: description.substring(0, 5000),
    availability: availability,
    link: link,
    mobileLink: link,
    imageLink: imageLink,
    price: {
      value: price.split(' ')[0],
      currency: currency
    },
    identifierExists: identifierExists,
    gtin: gtin,
    mpn: mpn,
    brand: brand,
    condition: 'new'
  };

  if (salePrice) {
    item.salePrice = {
      value: salePrice.split(' ')[0],
      currency: currency
    };
  }

  return item;
}

export function validateGoogleFeedItem(item) {
  const errors = [];
  if (!item.title) errors.push("Missing Title");
  if (!item.description) errors.push("Missing Description");
  if (!item.imageLink) errors.push("Missing Image");
  if (!item.price || !item.price.value) errors.push("Missing Price");
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Determines if a product or variant should be excluded from the feed entirely
 * before we even try to format it.
 */
export function shouldExcludeProduct(shopifyProduct, shopifyVariant) {
  // Exclude if product is not active
  if (shopifyProduct.status !== 'ACTIVE') {
    return true;
  }

  // Exclude if neither the variant nor the product has an image
  const hasVariantImage = !!shopifyVariant.image?.url;
  const hasProductImage = !!shopifyProduct.featuredImage?.url;
  
  if (!hasVariantImage && !hasProductImage) {
    return true;
  }

  return false;
}
