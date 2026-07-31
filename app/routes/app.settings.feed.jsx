import { Page, Layout, Card, Text } from "@shopify/polaris";

export default function FeedSettings() {
  return (
    <Page title="Feed Settings">
      <Layout>
        <Layout.Section>
          <Card padding="400">
            <Text as="p">This is the Feed Settings page (placeholder). Here we will configure Country, Language, Currency, etc.</Text>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
