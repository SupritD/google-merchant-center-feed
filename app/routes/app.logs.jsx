import { Page, Layout, Card, DataTable, Badge } from "@shopify/polaris";

export default function ActivityLogs() {
  const rows = [
    ['2026-08-01 10:45 AM', <Badge tone="info">System</Badge>, 'Scheduled sync job started.'],
    ['2026-08-01 10:46 AM', <Badge tone="success">Success</Badge>, 'Synced 1,180 products successfully.'],
    ['2026-08-01 10:46 AM', <Badge tone="critical">Error</Badge>, 'Failed to sync product ID 11121: Missing image.'],
  ];

  return (
    <Page title="Activity Logs">
      <Layout>
        <Layout.Section>
          <Card padding="0">
            <DataTable
              columnContentTypes={['text', 'text', 'text']}
              headings={['Timestamp', 'Level', 'Message']}
              rows={rows}
            />
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
