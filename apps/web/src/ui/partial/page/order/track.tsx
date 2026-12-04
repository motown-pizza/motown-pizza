'use client';

import React from 'react';
import { LayoutSection, LayoutIntroSection } from '@repo/ui';
import StepperOrderTracker from '@web/ui/common/stepper/order-tracker';
import {
  Avatar,
  Button,
  Card,
  Divider,
  Grid,
  GridCol,
  Group,
  NumberFormatter,
  Stack,
  Text,
} from '@mantine/core';
import { SECTION_SPACING } from '@repo/constants';
import { IconMapPin, IconPhone } from '@tabler/icons-react';
import { useSearchParams } from 'next/navigation';
import {
  useStoreOrder,
  useStoreOrderItem,
  useStoreProduct,
  useStoreProductVariant,
} from '@repo/store';

export default function Track() {
  const searchParams = useSearchParams();
  const trackingCode = searchParams.get('trackingCode') || undefined;
  const orderId = searchParams.get('orderId') || undefined;

  const { orders } = useStoreOrder();
  const { orderItems } = useStoreOrderItem();
  const { productVariants } = useStoreProductVariant();
  const { products } = useStoreProduct();

  const orderLookup = orderId || trackingCode;
  const order = orderLookup
    ? orders?.find((o) => o.id === orderId || o.trackingCode === trackingCode)
    : undefined;

  const orderItemsForOrder = order
    ? (orderItems || []).filter((oi) => oi.orderId === order.id)
    : [];

  // priceAtSale is treated as per-unit; if it is a line total,
  // remove the "* oi.quantity" here and in the item rows below.
  const total = orderItemsForOrder.reduce((sum, oi) => {
    const quantity =
      typeof oi.quantity === 'number' && Number.isFinite(oi.quantity) && oi.quantity > 0
        ? oi.quantity
        : 1;
    return sum + oi.priceAtSale * quantity;
  }, 0);

  return (
    <LayoutSection id="page-checkout-review-content" padded>
      <LayoutIntroSection
        props={{
          title: 'Track Order',
          desc: 'Keep track of how your order sequence is developing',
        }}
      />

      <Grid mt={SECTION_SPACING}>
        <GridCol span={{ base: 12, md: 7 }}>
          <StepperOrderTracker activeStatus={order?.orderStatus} />
        </GridCol>

        <GridCol span={{ base: 12, md: 5 }}>
          <Stack gap="md">
            <Card
              bg="var(--mantine-color-dark-8)"
              withBorder
              p="xl"
              h={250}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Stack align="center" gap="xs">
                <IconMapPin size={32} color="var(--mantine-color-dimmed)" />
                <Text c="dimmed" fz="sm">
                  Map view coming soon
                </Text>
              </Stack>
            </Card>

            <Card bg="var(--mantine-color-dark-8)" withBorder p="lg">
              {!orderLookup ? (
                <Stack gap="xs">
                  <Text fw={600} c="white">Enter your tracking code</Text>
                  <Text fz="sm" c="dimmed">
                    Open this page from your order confirmation to see live tracking.
                  </Text>
                </Stack>
              ) : !order ? (
                <Stack gap="xs">
                  <Text fw={600} c="white">Order not found</Text>
                  <Text fz="sm" c="dimmed">
                    No order matches {orderId ? 'order ID' : 'tracking code'} &quot;
                    {orderLookup}&quot.
                  </Text>
                </Stack>
              ) : (
                <>
                  <Group justify="space-between">
                    <Group>
                      <Avatar color="red" radius="xl">R</Avatar>
                      <Stack gap={0}>
                        <Text fw={600} c="white">Your rider</Text>
                        <Text fz="xs" c="dimmed">
                          Assigned once your pizza is boxed
                        </Text>
                      </Stack>
                    </Group>
                    <Button variant="default" leftSection={<IconPhone size={16} />}>
                      Call
                    </Button>
                  </Group>

                  <Divider my="md" />

                  <Text fw={600} c="white" mb="sm">
                    Order {order.trackingCode}
                  </Text>

                  <Stack gap="xs">
                    {orderItemsForOrder.map((oi) => {
                      const variant = productVariants?.find(
                        (v) => v.id === oi.productVariantId,
                      );
                      const product = products?.find(
                        (p) => p.id === variant?.productId,
                      );
                      const quantity =
                        typeof oi.quantity === 'number' &&
                        Number.isFinite(oi.quantity) &&
                        oi.quantity > 0
                          ? oi.quantity
                          : 1;
                      const lineTotal = oi.priceAtSale * quantity;
                      return (
                        <Group key={oi.id} justify="space-between">
                          <Text fz="sm" c="dimmed">
                            {product?.title || 'Item'} x{quantity}
                          </Text>
                          <Text fz="sm" c="white">
                            <NumberFormatter value={lineTotal} />
                          </Text>
                        </Group>
                      );
                    })}
                  </Stack>

                  <Divider my="md" />

                  <Group justify="space-between">
                    <Text fw={600} c="white">Total paid</Text>
                    <Text fw={600} c="white">
                      Kshs. <NumberFormatter value={total} />
                    </Text>
                  </Group>
                </>
              )}
            </Card>
          </Stack>
        </GridCol>
      </Grid>
    </LayoutSection>
  );
}