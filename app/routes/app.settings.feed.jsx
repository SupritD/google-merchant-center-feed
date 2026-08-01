import { Page, Layout, Card, Text } from "@shopify/polaris";

export default function FeedSettings() {
  return (
    <Page title="Feed Settings">
      <Layout>
        <Layout.Section>
          <Card>
            <Text as="p">
              This is the Feed Settings page (placeholder). Here we will configure feed settings.
            </Text>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
