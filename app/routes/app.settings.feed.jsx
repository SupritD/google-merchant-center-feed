import { Page, Layout, Card, Text, FormLayout, Select, Button, BlockStack, ChoiceList, Banner } from "@shopify/polaris";
import { useState, useCallback } from "react";
import { useLoaderData, useSubmit, useNavigation, useActionData } from "react-router";
import { authenticate } from "../shopify.server";
import { fetchMerchantAccounts } from "../services/googleMerchant.server";
import prisma from "../db.server";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  let accounts = [];
  let accountFetchError = null;
  try {
    accounts = await fetchMerchantAccounts(session.shop);
  } catch (error) {
    accountFetchError = error.message;
  }
  
  const settings = await prisma.feedSettings.findUnique({
    where: { shop: session.shop }
  });

  return { accounts, settings, accountFetchError };
};

export const action = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();
  
  const merchantId = formData.get("merchantId");
  const targetCountry = formData.get("targetCountry");
  const language = formData.get("language");
  const currency = formData.get("currency");
  const titlePreference = formData.get("titlePreference");
  const descPreference = formData.get("descPreference");
  const includeVariants = formData.get("includeVariants") === "true";

  await prisma.feedSettings.upsert({
    where: { shop: session.shop },
    update: {
      merchantId, targetCountry, language, currency, titlePreference, descPreference, includeVariants
    },
    create: {
      shop: session.shop,
      merchantId, targetCountry, language, currency, titlePreference, descPreference, includeVariants
    }
  });

  return { success: true };
};

export default function FeedSettings() {
  const { accounts, settings, accountFetchError } = useLoaderData();
  const submit = useSubmit();
  const navigation = useNavigation();
  const actionData = useActionData();

  // Create options array from Google API response
  const accountOptions = accounts && accounts.length > 0 
    ? accounts.map(acc => ({ label: `${acc.name} (${acc.id})`, value: acc.id }))
    : [{ label: 'No Accounts Found', value: '' }];

  const [merchantId, setMerchantId] = useState(settings?.merchantId || accountOptions[0].value);
  const [targetCountry, setTargetCountry] = useState(settings?.targetCountry || 'US');
  const [language, setLanguage] = useState(settings?.language || 'en');
  const [currency, setCurrency] = useState(settings?.currency || 'USD');
  const [titlePreference, setTitlePreference] = useState(settings?.titlePreference || 'title');
  const [descPreference, setDescPreference] = useState(settings?.descPreference || 'description');
  const [syncProductOptions, setSyncProductOptions] = useState(settings?.includeVariants === false ? [] : ['variants']);

  const handleMerchantIdChange = useCallback((value) => setMerchantId(value), []);
  const handleCountryChange = useCallback((value) => setTargetCountry(value), []);
  const handleLanguageChange = useCallback((value) => setLanguage(value), []);
  const handleCurrencyChange = useCallback((value) => setCurrency(value), []);
  const handleTitleChange = useCallback((value) => setTitlePreference(value), []);
  const handleDescChange = useCallback((value) => setDescPreference(value), []);
  const handleSyncProductOptionsChange = useCallback((value) => setSyncProductOptions(value), []);

  const countries = [
    {label: 'United States', value: 'US'},
    {label: 'United Kingdom', value: 'GB'},
    {label: 'Canada', value: 'CA'},
  ];

  const languages = [
    {label: 'English', value: 'en'},
    {label: 'French', value: 'fr'},
  ];

  const currencies = [
    {label: 'USD - US Dollar', value: 'USD'},
    {label: 'EUR - Euro', value: 'EUR'},
    {label: 'GBP - British Pound', value: 'GBP'},
  ];

  const handleSave = () => {
    const formData = new FormData();
    formData.append("merchantId", merchantId);
    formData.append("targetCountry", targetCountry);
    formData.append("language", language);
    formData.append("currency", currency);
    formData.append("titlePreference", titlePreference);
    formData.append("descPreference", descPreference);
    formData.append("includeVariants", syncProductOptions.includes('variants'));

    submit(formData, { method: "post" });
  };

  return (
    <Page title="Product Feed Settings" subtitle="Configure how your products are synced to Google Merchant Center.">
      <Layout>
        {actionData?.success && (
          <Layout.Section>
            <ui-title-bar title="Settings Saved">
              <button variant="primary" onClick={() => shopify.toast.show('Feed settings updated successfully')}>Show Toast</button>
            </ui-title-bar>
            <script>
              shopify.toast.show('Feed settings updated successfully');
            </script>
          </Layout.Section>
        )}
        {accountFetchError && (
          <Layout.Section>
            <Banner tone="critical" title="Failed to load Google Merchant Center Accounts">
              <p>{accountFetchError}</p>
              <p>Please check your Google connection and try again.</p>
            </Banner>
          </Layout.Section>
        )}
        <Layout.Section>
          <BlockStack gap="500">
            
            {/* Account Settings */}
            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">Google Merchant Center Account</Text>
                <Text as="p" tone="subdued">Select the target Google Merchant Center account for your products.</Text>
                <FormLayout>
                  <Select
                    label="Merchant Center ID"
                    options={accountOptions}
                    value={merchantId}
                    onChange={handleMerchantIdChange}
                  />
                </FormLayout>
              </BlockStack>
            </Card>

            {/* Target Market Settings */}
            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">Target Market</Text>
                <Text as="p" tone="subdued">Select the primary country and language where your products will be sold and shipped.</Text>
                <FormLayout>
                  <FormLayout.Group>
                    <Select
                      label="Target Country"
                      options={countries}
                      value={targetCountry}
                      onChange={handleCountryChange}
                    />
                    <Select
                      label="Language"
                      options={languages}
                      value={language}
                      onChange={handleLanguageChange}
                    />
                    <Select
                      label="Currency"
                      options={currencies}
                      value={currency}
                      onChange={handleCurrencyChange}
                    />
                  </FormLayout.Group>
                </FormLayout>
              </BlockStack>
            </Card>

            {/* Product Mapping Settings */}
            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">Product Attribute Mapping</Text>
                <Text as="p" tone="subdued">Choose which Shopify fields map to Google's product attributes.</Text>
                <FormLayout>
                  <Select
                    label="Product Title Preference"
                    options={[
                      {label: 'Product Title', value: 'title'},
                      {label: 'SEO Title', value: 'seo_title'},
                      {label: 'Product Title with Variant (e.g. Shirt - Red)', value: 'title_variant'}
                    ]}
                    value={titlePreference}
                    onChange={handleTitleChange}
                    helpText="We recommend using SEO title if it is heavily optimized for search."
                  />
                  <Select
                    label="Product Description Preference"
                    options={[
                      {label: 'Product Description', value: 'description'},
                      {label: 'SEO Description', value: 'seo_description'}
                    ]}
                    value={descPreference}
                    onChange={handleDescChange}
                  />
                </FormLayout>
              </BlockStack>
            </Card>

            {/* Sync Preferences */}
            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">Sync Preferences</Text>
                <ChoiceList
                  title="Include variants?"
                  choices={[
                    {label: 'Sync all product variants as separate items in Google', value: 'variants'},
                  ]}
                  selected={syncProductOptions}
                  onChange={handleSyncProductOptionsChange}
                  allowMultiple
                />
                
                <div style={{ marginTop: '1rem' }}>
                  <Button primary onClick={handleSave} loading={navigation.state !== "idle"}>Save Settings</Button>
                </div>
              </BlockStack>
            </Card>

          </BlockStack>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
