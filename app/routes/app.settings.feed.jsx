import { Page, Layout, Card, Text, FormLayout, Select, Button, BlockStack, ChoiceList } from "@shopify/polaris";
import { useState, useCallback } from "react";

export default function FeedSettings() {
  const [targetCountry, setTargetCountry] = useState('US');
  const [language, setLanguage] = useState('en');
  const [currency, setCurrency] = useState('USD');
  const [titlePreference, setTitlePreference] = useState('title');
  const [descPreference, setDescPreference] = useState('description');
  const [syncProductOptions, setSyncProductOptions] = useState(['variants']);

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
    {label: 'Australia', value: 'AU'},
    {label: 'Germany', value: 'DE'},
    {label: 'France', value: 'FR'},
    {label: 'Japan', value: 'JP'},
    {label: 'India', value: 'IN'},
    {label: 'Brazil', value: 'BR'},
    {label: 'Italy', value: 'IT'},
    {label: 'Spain', value: 'ES'},
    {label: 'Netherlands', value: 'NL'},
    // In production, this list would be populated via an API or full constants file.
  ];

  const languages = [
    {label: 'English', value: 'en'},
    {label: 'French', value: 'fr'},
    {label: 'German', value: 'de'},
    {label: 'Japanese', value: 'ja'},
    {label: 'Spanish', value: 'es'},
    {label: 'Portuguese', value: 'pt'},
    {label: 'Italian', value: 'it'},
    {label: 'Dutch', value: 'nl'},
  ];

  const currencies = [
    {label: 'USD - US Dollar', value: 'USD'},
    {label: 'EUR - Euro', value: 'EUR'},
    {label: 'GBP - British Pound', value: 'GBP'},
    {label: 'CAD - Canadian Dollar', value: 'CAD'},
    {label: 'AUD - Australian Dollar', value: 'AUD'},
    {label: 'JPY - Japanese Yen', value: 'JPY'},
    {label: 'INR - Indian Rupee', value: 'INR'},
  ];

  return (
    <Page title="Product Feed Settings" subtitle="Configure how your products are synced to Google Merchant Center.">
      <Layout>
        <Layout.Section>
          <BlockStack gap="500">
            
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
                  <Button primary>Save Settings</Button>
                </div>
              </BlockStack>
            </Card>

          </BlockStack>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
