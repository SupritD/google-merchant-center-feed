import { Page, Layout, Card, DataTable, Badge, Text } from "@shopify/polaris";
import { useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  
  const logs = await prisma.syncLog.findMany({
    where: { shop: session.shop },
    orderBy: { createdAt: 'desc' },
    take: 100 // Limit to latest 100 logs
  });

  return { logs };
};

export default function ActivityLogs() {
  const { logs } = useLoaderData();

  // Helper function to infer the log level badge based on message content
  const getBadgeForMessage = (msg) => {
    const lowerMsg = msg.toLowerCase();
    if (lowerMsg.includes('error') || lowerMsg.includes('failed')) {
      return <Badge tone="critical">Error</Badge>;
    }
    if (lowerMsg.includes('success') || lowerMsg.includes('complete')) {
      return <Badge tone="success">Success</Badge>;
    }
    if (lowerMsg.includes('webhook')) {
      return <Badge tone="attention">Webhook</Badge>;
    }
    return <Badge tone="info">System</Badge>;
  };

  const rows = logs.map(log => [
    new Date(log.createdAt).toLocaleString(),
    getBadgeForMessage(log.message),
    log.message
  ]);

  return (
    <Page title="Activity Logs">
      <Layout>
        <Layout.Section>
          <Card padding="0">
            {rows.length > 0 ? (
              <DataTable
                columnContentTypes={['text', 'text', 'text']}
                headings={['Timestamp', 'Level', 'Message']}
                rows={rows}
              />
            ) : (
              <div style={{ padding: '2rem', textAlign: 'center' }}>
                <Text as="p" tone="subdued">No activity logs yet. Run a Quick Sync to generate some system events.</Text>
              </div>
            )}
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
