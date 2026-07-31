import { Page, Layout, Card, Text } from "@shopify/polaris";

export default function ActivityLogs() {
  return (
    <Page title="Activity Logs">
      <Layout>
        <Layout.Section>
          <Card padding="400">
            <Text as="p">This is the Activity Logs page (placeholder). Here we will display system errors and detailed sync histories.</Text>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
