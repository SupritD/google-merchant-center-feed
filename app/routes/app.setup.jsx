import { Page, Layout, Card, Text } from "@shopify/polaris";

export default function SetupWizard() {
  return (
    <Page title="Setup Wizard">
      <Layout>
        <Layout.Section>
          <Card>
            <Text as="p">
              This is the Setup Wizard page (placeholder). Here we will build the step-by-step onboarding flow.
            </Text>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
