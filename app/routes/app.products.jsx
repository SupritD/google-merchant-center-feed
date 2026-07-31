import { Page, Layout, Card, Text } from "@shopify/polaris";

export default function Products() {
  return (
    <Page title="Products">
      <Layout>
        <Layout.Section>
          <Card padding="400">
            <Text as="p">This is the Products management page (placeholder). Here we will list all synced products and their status.</Text>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
