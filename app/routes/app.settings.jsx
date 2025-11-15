import { useState } from "react";
import { useFetcher, useLoaderData } from "@remix-run/react";
import {
  Page,
  Layout,
  Card,
  Button,
  Select,
  FormLayout,
  TextField
} from "@shopify/polaris";
import {
  TitleBar,
  useAppBridge
} from "@shopify/app-bridge-react";

import { json } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import ProductPicker from "../components/ProductPicker";
import prisma from "../db.server";

export const loader = async ({ request }) => {
  await authenticate.admin(request);

  const existing = await prisma.palletConfig.findFirst({
    orderBy: { createdAt: "desc" },
  });

  return json({ config: existing });
};

export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();

  const status = formData.get("status");
  const productHandle = formData.get("productVariantId");
  const title = formData.get("title");
  const methodName = formData.get("methodName");
  const description = formData.get("description");
  const storefrontApi = formData.get("storeFrontApi");

  try {
    await prisma.palletConfig.create({
      data: {
        status,
        productHandle,
        title,
        methodName,
        description,
        storefrontApi,
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Error saving config:", error);
    return { error: "Failed to save configuration" };
  }
};

export default function Index() {
  const fetcher = useFetcher();
  const { config } = useLoaderData();
  const app = useAppBridge();

  const [status, setStatus] = useState(config?.status || "enabled");
  const [productVariantId, setproductVariantId] = useState(config?.productHandle || "");
  const [title, setTitle] = useState(config?.title || "");
  const [methodName, setMethodName] = useState(config?.methodName || "");
  const [description, setDescription] = useState(config?.description || "");
  const [storefrontApi, setStorefrontApi] = useState(config?.storefrontApi || "");

  return (
    <Page>
      <TitleBar title="Pallete Metrix" />
      <fetcher.Form method="post">
        <Layout>
          <Layout.AnnotatedSection
            id="palleteStatus"
            title="Status"
            description="Enable/disable pallete functionality."
          >
            <Card sectioned>
              <FormLayout>
                <Select
                  name="status"
                  label="Status"
                  options={[
                    { label: "Enabled", value: "enabled" },
                    { label: "Disabled", value: "disabled" }
                  ]}
                  onChange={setStatus}
                  value={status}
                />
              </FormLayout>
            </Card>
          </Layout.AnnotatedSection>

          <Layout.AnnotatedSection
            id="palleteItem"
            title="Product"
            description="Configure Pallete Item here."
          >
            <Card sectioned>
              <FormLayout>
                <ProductPicker
                  onProductSelect={(variantId) => setproductVariantId(variantId)}
                  initialVariantId={productVariantId}
                />
                <input type="hidden" name="productVariantId" value={productVariantId} />
              </FormLayout>
            </Card>
          </Layout.AnnotatedSection>

          <Layout.AnnotatedSection
            id="configurations"
            title="Shipping Method Configurations"
            description="Shopify and your customers will use this information to contact you."
          >
            <Card sectioned>
              <FormLayout>
                <TextField
                  name="title"
                  label="Title"
                  value={title}
                  onChange={setTitle}
                  autoComplete="off"
                />
                <TextField
                  name="methodName"
                  label="Method Name"
                  value={methodName}
                  onChange={setMethodName}
                  autoComplete="off"
                />
                <TextField
                  name="description"
                  multiline={4}
                  label="Description"
                  value={description}
                  onChange={setDescription}
                  autoComplete="off"
                />
              </FormLayout>
            </Card>
          </Layout.AnnotatedSection>

          <Layout.AnnotatedSection
            id="storefront_api"
            title="Storefront Settings"
            description=""
          >
            <Card sectioned>
              <FormLayout>
                <TextField
                  name="storeFrontApi"
                  label="Add Storefront API"
                  value={storefrontApi}
                  onChange={setStorefrontApi}
                  autoComplete="off"
                  requiredIndicator
                />
              </FormLayout>
            </Card>
          </Layout.AnnotatedSection>

          <Layout.Section>
            <Button submit variant="primary">
              Save Configuration
            </Button>
          </Layout.Section>
        </Layout>
      </fetcher.Form>
    </Page>
  );
}
