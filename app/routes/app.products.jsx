import { Page, Layout, Card, Text } from "@shopify/polaris";

export default function Products() {
  return (
    <Page title="Products">
      <Layout>
        <Layout.Section>
          <Card>
            <Text as="p">
              This is the Products page (placeholder). Here we will manage products and their sync status.
            </Text>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
