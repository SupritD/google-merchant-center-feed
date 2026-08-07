import { Page, Layout, Card, Text, BlockStack, Button, InlineGrid, List, MediaCard, VideoThumbnail, Link } from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import { useLoaderData } from "react-router";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  return { shop: session.shop };
};

export default function AppSetup() {
  const { shop } = useLoaderData();

  return (
    <Page title="App setup">
      <Layout>
        
        {/* Top Marketing Card */}
        <Layout.Section>
          <Card padding="1200">
            <InlineGrid columns={{ xs: 1, md: '1fr 1fr' }} gap="800" alignItems="center">
              
              <BlockStack gap="500">
                <Text as="h2" variant="headingLg">Drive sales and reach more customers</Text>
                
                <BlockStack gap="400">
                  <List type="bullet">
                    <List.Item>Show your products on Google for free</List.Item>
                    <List.Item>Reach even more customers with ads</List.Item>
                    <List.Item>Manage your products directly through Shopify</List.Item>
                  </List>
                </BlockStack>
                
                <div style={{ marginTop: '0.5rem' }}>
                  <Button 
                    size="large" 
                    tone="critical" 
                    variant="primary"
                    onClick={() => {
                      window.open(`/api/auth/google?shop=${shop}`, '_top');
                    }}
                  >
                    Connect Google account
                  </Button>
                </div>
                
                <Text as="p" tone="subdued" variant="bodySm">
                  Shopify uses this account to manage and sync with Google. <Link url="#">Learn more</Link>
                </Text>
              </BlockStack>
              
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <img 
                  src="/google_illustration.png" 
                  alt="Google UI" 
                  style={{ maxWidth: '100%', maxHeight: '250px', objectFit: 'contain' }} 
                />
              </div>

            </InlineGrid>
          </Card>
        </Layout.Section>

        {/* Video Card */}
        <Layout.Section>
          <MediaCard
            title="Join the 3 million Shopify merchants using Google to help grow their business."
            description="Watch how Playa Society used Google and Shopify together to grow their business."
            popoverActions={[{content: 'Dismiss', onAction: () => {}}]}
            size="medium"
          >
            <VideoThumbnail
              videoLength={185}
              thumbnailUrl="https://burst.shopifycdn.com/photos/business-woman-smiling-in-office.jpg?width=1850"
              onClick={() => console.log('Video clicked')}
            />
          </MediaCard>
        </Layout.Section>

        <Layout.Section>
          <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto', paddingTop: '1rem', paddingBottom: '3rem' }}>
            <Text as="p" tone="subdued" variant="bodySm">
              If you're in the European Economic Area or Switzerland, note that your Merchant Center account needs a <Link url="#">Comparison Shopping Service (CSS)</Link> associated with it. If you proceed, it will be linked to Google's CSS by default, Google Shopping. <Link url="#">You can change the CSS at any time.</Link> You can continue using the Google & YouTube app with any CSS of your choice.
            </Text>
          </div>
        </Layout.Section>

      </Layout>
    </Page>
  );
}
