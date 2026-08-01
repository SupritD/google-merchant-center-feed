import { Page, Layout, Card, DataTable, Badge } from "@shopify/polaris";

export default function Products() {
  const rows = [
    ['T-Shirt', '12345', <Badge tone="success">Approved</Badge>, 'No issues'],
    ['Sneakers', '67890', <Badge tone="attention">Pending</Badge>, 'Waiting for Google'],
    ['Hat', '11121', <Badge tone="critical">Disapproved</Badge>, 'Missing image link'],
  ];

  return (
    <Page title="Products">
      <Layout>
        <Layout.Section>
          <Card padding="0">
            <DataTable
              columnContentTypes={['text', 'text', 'text', 'text']}
              headings={['Product Name', 'Shopify ID', 'Sync Status', 'Diagnostics']}
              rows={rows}
            />
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
