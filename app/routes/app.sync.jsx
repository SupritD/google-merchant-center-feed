import { Page, Layout, Card, Text, BlockStack, Button, InlineStack, IndexTable, Badge } from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { useLoaderData, useFetcher } from "react-router";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const history = await prisma.syncHistory.findMany({
    where: { shop: session.shop },
    orderBy: { startTime: 'desc' },
    take: 10
  });

  // Check if a job is currently queued or running
  const activeJob = await prisma.syncJob.findFirst({
    where: { shop: session.shop, status: { in: ['QUEUED', 'RUNNING'] } }
  });

  return { history, isSyncing: !!activeJob };
};

export default function SyncCenter() {
  const { history, isSyncing } = useLoaderData();
  const fetcher = useFetcher();
  
  const isCurrentlySyncing = isSyncing || fetcher.state !== "idle";

  const rowMarkup = history.map(({ id, startTime, endTime, status, durationMs }, index) => (
    <IndexTable.Row id={id} key={id} position={index}>
      <IndexTable.Cell>
        <Text variant="bodyMd" fontWeight="bold" as="span">
          {new Date(startTime).toLocaleString()}
        </Text>
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Badge tone={status === 'COMPLETED' ? 'success' : status === 'FAILED' ? 'critical' : 'info'}>
          {status}
        </Badge>
      </IndexTable.Cell>
      <IndexTable.Cell>{endTime ? new Date(endTime).toLocaleString() : '-'}</IndexTable.Cell>
      <IndexTable.Cell>{durationMs ? `${(durationMs / 1000).toFixed(1)}s` : '-'}</IndexTable.Cell>
    </IndexTable.Row>
  ));

  return (
    <Page title="Sync Center">
      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <InlineStack align="space-between">
                <Text as="h2" variant="headingMd">Manual Sync</Text>
                <Button 
                  tone="success" 
                  variant="primary" 
                  loading={isCurrentlySyncing}
                  onClick={() => fetcher.submit({}, { method: "post", action: "/api/sync/start" })}
                >
                  Run Full Sync
                </Button>
              </InlineStack>
              <Text as="p">Trigger a complete re-sync of all products to Google Merchant Center.</Text>
            </BlockStack>
          </Card>
        </Layout.Section>

        <Layout.Section>
          <Card padding="0">
            <IndexTable
              itemCount={history.length}
              headings={[
                {title: 'Start Time'},
                {title: 'Status'},
                {title: 'End Time'},
                {title: 'Duration'},
              ]}
              selectable={false}
            >
              {rowMarkup}
            </IndexTable>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
