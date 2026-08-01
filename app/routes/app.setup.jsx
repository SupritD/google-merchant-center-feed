import { Page, Layout, Card, Text, BlockStack, Button, InlineStack } from "@shopify/polaris";

export default function SetupWizard() {
  return (
    <Page title="Setup Wizard">
      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">Connect Your Accounts</Text>
              <Text as="p">Follow these steps to connect your Shopify store to Google Merchant Center.</Text>
              
              <InlineStack align="space-between" blockAlign="center">
                <Text as="h3" variant="headingSm">1. Connect Google Account</Text>
                <Button>Connect</Button>
              </InlineStack>
              
              <InlineStack align="space-between" blockAlign="center">
                <Text as="h3" variant="headingSm">2. Select Merchant Center</Text>
                <Button disabled>Select</Button>
              </InlineStack>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
