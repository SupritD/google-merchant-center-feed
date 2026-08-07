import { Page, Layout, Card, Text, BlockStack, InlineGrid, Button, Badge, Divider, List, Box } from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { redirect, useFetcher, useLoaderData } from "react-router";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  
  const googleAccount = await prisma.googleAccount.findUnique({
    where: { shop: session.shop }
  });

  if (!googleAccount) {
    return redirect("/app/setup");
  }

  // Fetch live metrics
  const totalProducts = await prisma.productCache.count({ where: { shop: session.shop } });
  const syncedProducts = await prisma.productCache.count({ where: { shop: session.shop, status: 'SYNCED' } });
  
  const approvedProducts = await prisma.productStatus.count({ where: { shop: session.shop, approvalStatus: 'APPROVED' } });
  const disapprovedProducts = await prisma.productStatus.count({ where: { shop: session.shop, approvalStatus: 'DISAPPROVED' } });
  
  // Pending = synced products that don't have a Google approval/disapproval status yet
  const totalWithStatus = approvedProducts + disapprovedProducts;
  const pendingProducts = Math.max(0, syncedProducts - totalWithStatus);

  // Fetch top issues
  const diagnosticRecord = await prisma.merchantDiagnostic.findFirst({ where: { shop: session.shop } });
  let topIssues = [];
  if (diagnosticRecord && diagnosticRecord.issues) {
    try {
      topIssues = JSON.parse(diagnosticRecord.issues);
    } catch (e) {
      console.error(e);
    }
  }

  // Fetch last sync
  const lastSync = await prisma.syncHistory.findFirst({
    where: { shop: session.shop },
    orderBy: { startTime: 'desc' }
  });

  return {
    shop: session.shop,
    googleConnected: !!googleAccount,
    metrics: { totalProducts, syncedProducts, approvedProducts, disapprovedProducts, pendingProducts },
    topIssues,
    lastSync
  };
};

export default function Dashboard() {
  const { shop, googleConnected, metrics, topIssues, lastSync } = useLoaderData();
  const fetcher = useFetcher();
  const isSyncing = fetcher.state !== "idle" || lastSync?.status === 'RUNNING';

  return (
    <Page
      title="Dashboard"
      primaryAction={{ 
        content: 'Quick Sync', 
        loading: isSyncing,
        onAction: () => fetcher.submit({}, { method: "post", action: "/api/sync/start" }) 
      }}
    >
      <Layout>
        {/* Account Status */}
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">Account Status</Text>
              <InlineGrid columns={{ xs: 1, sm: 2 }} gap="400">
                <BlockStack gap="200">
                  <Text as="h3" variant="headingSm">Shopify Store</Text>
                  <Badge tone="success">Connected</Badge>
                  <Text as="p" variant="bodyMd">{shop}</Text>
                </BlockStack>
                <BlockStack gap="200">
                  <Text as="h3" variant="headingSm">Google Merchant Center</Text>
                  {googleConnected ? (
                     <Badge tone="success">Connected</Badge>
                  ) : (
                    <>
                      <Badge tone="attention">Not Connected</Badge>
                      <Button size="micro" onClick={() => window.open(`/api/auth/google?shop=${shop}`, '_top')}>Connect Account</Button>
                    </>
                  )}
                </BlockStack>
              </InlineGrid>
            </BlockStack>
          </Card>
        </Layout.Section>

        {/* Metrics Grid */}
        <Layout.Section>
          <InlineGrid columns={{ xs: 2, sm: 4 }} gap="400">
            <Card>
              <BlockStack gap="200">
                <Text as="p" variant="bodySm" tone="subdued">Total Synced</Text>
                <Text as="p" variant="headingXl">{metrics.syncedProducts} / {metrics.totalProducts}</Text>
              </BlockStack>
            </Card>
            <Card>
              <BlockStack gap="200">
                <Text as="p" variant="bodySm" tone="subdued">Approved (GMC)</Text>
                <Text as="p" variant="headingXl" tone="success">{metrics.approvedProducts}</Text>
              </BlockStack>
            </Card>
            <Card>
              <BlockStack gap="200">
                <Text as="p" variant="bodySm" tone="subdued">Pending (GMC)</Text>
                <Text as="p" variant="headingXl">{metrics.pendingProducts}</Text>
              </BlockStack>
            </Card>
            <Card>
              <BlockStack gap="200">
                <Text as="p" variant="bodySm" tone="subdued">Disapproved (GMC)</Text>
                <Text as="p" variant="headingXl" tone={metrics.disapprovedProducts > 0 ? "critical" : undefined}>{metrics.disapprovedProducts}</Text>
              </BlockStack>
            </Card>
          </InlineGrid>
        </Layout.Section>

        {/* Diagnostics & Sync Info */}
        <Layout.Section>
          <InlineGrid columns={{ xs: 1, md: 2 }} gap="400">
            
            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">Top Diagnostics Issues</Text>
                {topIssues.length > 0 ? (
                  <List type="bullet">
                    {topIssues.slice(0, 5).map((issue, i) => (
                      <List.Item key={i}>
                        <Text as="span" fontWeight="bold">{issue.title}: </Text>
                        <Text as="span" tone="critical">{issue.issue}</Text>
                        <Text as="p" variant="bodySm" tone="subdued">{issue.detail}</Text>
                      </List.Item>
                    ))}
                  </List>
                ) : (
                  <Box padding="400">
                    <Text as="p" tone="subdued">No diagnostic issues found! Your products look great.</Text>
                  </Box>
                )}
              </BlockStack>
            </Card>

            <Card>
              <BlockStack gap="400">
                <Text as="h2" variant="headingMd">Sync Information</Text>
                <BlockStack gap="200">
                  <InlineGrid columns="1fr auto">
                    <Text as="p">Last Sync Time</Text>
                    <Text as="p" fontWeight="bold">{lastSync?.startTime ? new Date(lastSync.startTime).toLocaleString() : 'Never'}</Text>
                  </InlineGrid>
                  <Divider />
                  <InlineGrid columns="1fr auto">
                    <Text as="p">Sync Status</Text>
                    <Badge tone={lastSync?.status === 'COMPLETED' ? 'success' : lastSync?.status === 'RUNNING' ? 'info' : lastSync?.status === 'FAILED' ? 'critical' : 'new'}>
                      {lastSync?.status || 'IDLE'}
                    </Badge>
                  </InlineGrid>
                </BlockStack>
              </BlockStack>
            </Card>

          </InlineGrid>
        </Layout.Section>

      </Layout>
      <div style={{ paddingBottom: '2rem' }} />
    </Page>
  );
}
