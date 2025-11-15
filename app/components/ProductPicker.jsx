import React, { useState } from "react";
import { Button, Text } from "@shopify/polaris";

const ProductPicker = ({ onProductSelect }) => {
  const [productTitle, setProductTitle] = useState(null);

  const handleOpenPicker = async (type) => {
    try {
      const picker = await shopify.resourcePicker({
        type: 'product',
        multiple: type === 'n',
        filter: {
          variants: true,
        },
      });

      if (picker && picker.length > 0) {
        const selectedProduct = picker[0];
        console.log("selectedProduct", selectedProduct);
        
        const gid = selectedProduct.variants[0].id;
        const variantId = gid.split("/").pop();

        setProductTitle(selectedProduct.title);

        if (onProductSelect) {
          onProductSelect(variantId);
        }
      }
    } catch (error) {
      console.error("Error opening product picker:", error);
    }
  };

  return (
    <>
      {productTitle && (
        <div style={{ marginTop: '10px' }}>
          <Text variation="strong"><b>Selected:</b> {productTitle}</Text>
        </div>
      )}
      <br />
      <Button onClick={() => handleOpenPicker("y")}>
        {productTitle ? "Change Product" : "Select Product"}
      </Button>
    </>
  );
};

export default ProductPicker;
