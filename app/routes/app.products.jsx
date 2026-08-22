import { Page, Layout, Card, IndexTable, Badge, Text, useIndexResourceState, Button, Banner } from "@shopify/polaris";
import { useLoaderData, useRevalidator, useNavigate } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { useState, useCallback } from "react";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const url = new URL(request.url);
  const page = parseInt(url.searchParams.get("page") || "1", 10);
  const pageSize = 50;
  const skip = (page - 1) * pageSize;

  const totalProducts = await prisma.productCache.count({
    where: { shop: session.shop }
  });

  const products = await prisma.productCache.findMany({
    where: { shop: session.shop },
    take: pageSize,
    skip: skip,
    orderBy: { shopifyId: 'asc' }
  });

  const statuses = await prisma.productStatus.findMany({
    where: { shop: session.shop }
  });

  const diagnosticRecord = await prisma.merchantDiagnostic.findFirst({
    where: { shop: session.shop }
  });
  let issues = [];
  if (diagnosticRecord?.issues) {
    try { issues = JSON.parse(diagnosticRecord.issues); } catch (e) { console.warn("Failed to parse diagnostic issues", e); }
  }

  const statusMap = {};
  for (const s of statuses) {
    statusMap[s.shopifyId] = s.approvalStatus;
  }
  const issueMap = {};
  for (const issue of issues) {
    if (!issueMap[issue.productId]) issueMap[issue.productId] = [];
    issueMap[issue.productId].push(issue.issue);
  }

  const merged = products.map(p => ({
    id: p.id,
    title: p.title,
    shopifyId: p.shopifyId,
    syncStatus: p.status,
    excluded: p.excluded,
    approval: p.excluded ? 'EXCLUDED' : (statusMap[p.shopifyId] || p.status),
    diagnostic: (issueMap[p.shopifyId] || []).join(', ') || 'No issues'
  }));

  return { products: merged, totalProducts, page, pageSize };
};

export default function Products() {
  const { products, totalProducts, page, pageSize } = useLoaderData();
  const revalidator = useRevalidator();
  const navigate = useNavigate();
  const [bannerMessage, setBannerMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const resourceName = { singular: 'product', plural: 'products' };
  const hasNextPage = page * pageSize < totalProducts;
  const hasPreviousPage = page > 1;

  const { selectedResources, allResourcesSelected, handleSelectionChange, clearSelection } =
    useIndexResourceState(products);

  const toneMap = {
    'APPROVED': 'success',
    'DISAPPROVED': 'critical',
    'PENDING': 'attention',
    'SYNCED': 'info',
    'EXCLUDED': 'new',
    'FAILED': 'critical'
  };

  const handleBulkAction = useCallback(async (actionType) => {
    setLoading(true);
    setBannerMessage(null);
    try {
      if (actionType === 'sync') {
        await fetch('/api/sync/selective', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productIds: selectedResources })
        });
        setBannerMessage({ tone: 'success', content: `Syncing ${selectedResources.length} product(s)...` });
      } else if (actionType === 'exclude') {
        await fetch('/api/products/exclude', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productIds: selectedResources, action: 'exclude' })
        });
        setBannerMessage({ tone: 'success', content: `Excluded ${selectedResources.length} product(s) from Google Shopping.` });
      } else if (actionType === 'include') {
        await fetch('/api/products/exclude', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productIds: selectedResources, action: 'include' })
        });
        setBannerMessage({ tone: 'success', content: `Re-included ${selectedResources.length} product(s). They will sync on next Quick Sync.` });
      }
      clearSelection();
      revalidator.revalidate();
    } catch (e) {
      setBannerMessage({ tone: 'critical', content: `Error: ${e.message}` });
    }
    setLoading(false);
  }, [selectedResources, clearSelection, revalidator]);

  const handleSingleResync = useCallback(async (productId) => {
    setLoading(true);
    setBannerMessage(null);
    try {
      await fetch('/api/sync/selective', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productIds: [productId] })
      });
      setBannerMessage({ tone: 'success', content: `Re-syncing product to Google for review...` });
      revalidator.revalidate();
    } catch (e) {
      setBannerMessage({ tone: 'critical', content: `Error: ${e.message}` });
    }
    setLoading(false);
  }, [revalidator]);

  const promotedBulkActions = [
    { content: 'Sync Selected', onAction: () => handleBulkAction('sync') },
  ];

  const bulkActions = [
    { content: 'Exclude from Google', onAction: () => handleBulkAction('exclude') },
    { content: 'Include in Google', onAction: () => handleBulkAction('include') },
  ];

  const rowMarkup = products.map((product, index) => (
    <IndexTable.Row
      id={product.id}
      key={product.id}
      selected={selectedResources.includes(product.id)}
      position={index}
    >
      <IndexTable.Cell>
        <Text variant="bodyMd" fontWeight="bold">{product.title}</Text>
      </IndexTable.Cell>
      <IndexTable.Cell>{product.shopifyId}</IndexTable.Cell>
      <IndexTable.Cell>
        <Badge tone={toneMap[product.approval] || 'new'}>{product.approval}</Badge>
      </IndexTable.Cell>
      <IndexTable.Cell>{product.diagnostic}</IndexTable.Cell>
      <IndexTable.Cell>
        {product.approval === 'DISAPPROVED' && (
          <Button size="micro" onClick={() => handleSingleResync(product.id)} loading={loading}>
            Re-sync
          </Button>
        )}
        {product.excluded && (
          <Button size="micro" tone="success" onClick={() => {
            fetch('/api/products/exclude', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ productIds: [product.id], action: 'include' })
            }).then(() => revalidator.revalidate());
          }}>
            Re-include
          </Button>
        )}
      </IndexTable.Cell>
    </IndexTable.Row>
  ));

  return (
    <Page title="Products">
      <Layout>
        {bannerMessage && (
          <Layout.Section>
            <Banner
              tone={bannerMessage.tone}
              onDismiss={() => setBannerMessage(null)}
            >
              <p>{bannerMessage.content}</p>
            </Banner>
          </Layout.Section>
        )}
        <Layout.Section>
          <Card padding="0">
            <IndexTable
              resourceName={resourceName}
              itemCount={products.length}
              selectedItemsCount={allResourcesSelected ? 'All' : selectedResources.length}
              onSelectionChange={handleSelectionChange}
              headings={[
                { title: 'Product Name' },
                { title: 'Shopify ID' },
                { title: 'Google Status' },
                { title: 'Diagnostics' },
                { title: 'Actions' },
              ]}
              promotedBulkActions={promotedBulkActions}
              bulkActions={bulkActions}
              loading={loading}
              pagination={{
                hasNext: hasNextPage,
                hasPrevious: hasPreviousPage,
                onNext: () => navigate(`?page=${page + 1}`),
                onPrevious: () => navigate(`?page=${page - 1}`)
              }}
            >
              {rowMarkup}
            </IndexTable>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
