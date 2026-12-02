import React, { useMemo } from 'react';
import { Box, Center, Grid, GridCol, Group, Loader, Text, Title } from '@mantine/core';
import CardMenuMain from '@web/ui/common/cards/menu/main';
import { ProductDietaryType, ProductType } from '@repo/types';
import { useStoreOrder, useStoreOrderItem, useStoreProduct, useStoreProductVariant } from '@repo/store';
import { SECTION_SPACING } from '@repo/constants';
import { sortArray } from '@repo/utils';
import { Order } from '@repo/types';

export default function Pizzas({
  options,
}: {
  options?: { withAside?: boolean; filterBy?: ProductDietaryType };
}) {
  const { products } = useStoreProduct();
  const { orders } = useStoreOrder();
  const { orderItems } = useStoreOrderItem();
  const { productVariants } = useStoreProductVariant();

  const pizzas = sortArray(
    products?.filter((p) => {
      if (p.status != 'ACTIVE') return false;
      if (p.type !== ProductType.PIZZA) return false;
      if (!p.dietaryClass) return false;
      if (!options?.filterBy) return true;

      const includesClass = options.filterBy.includes(p.dietaryClass.toLowerCase());
      const includesSubClass =
        p.dietarySubClass && options.filterBy.includes(p.dietarySubClass.toLowerCase());

      if (includesClass || includesSubClass) return true;
      return false;
    }) || [],
    (i) => i.updatedAt,
    Order.DESCENDING,
  );

  const popularPizzas = useMemo(() => {
    if (!orders?.length || !orderItems?.length || !productVariants?.length) {
      return pizzas.slice(0, 3);
    }
    const orderIds = new Set(orders.map((o) => o.id));
    const variantToProduct = new Map<string, string>();
    productVariants.forEach((pv) => {
      if (pv.productId) variantToProduct.set(pv.id, pv.productId);
    });
    const counts = new Map<string, number>();
    orderItems.forEach((oi) => {
      if (!orderIds.has(oi.orderId)) return;
      const productId = variantToProduct.get(oi.productVariantId);
      if (!productId) return;
      const quantity =
        typeof oi.quantity === 'number' && Number.isFinite(oi.quantity) && oi.quantity > 0
          ? oi.quantity
          : 1;
      counts.set(productId, (counts.get(productId) || 0) + quantity);
    });
    return [...pizzas]
      .sort((a, b) => (counts.get(b.id) || 0) - (counts.get(a.id) || 0))
      .slice(0, 3);
  }, [pizzas, orders, orderItems, productVariants]);

  return products === undefined ? (
    <Center py={SECTION_SPACING} mih={400}>
      <Loader />
    </Center>
  ) : !pizzas?.length ? (
    <Center py={SECTION_SPACING} mih={400}>
      <Text>No pizzas found.</Text>
    </Center>
  ) : (
    <>
      {/* <Grid>
      {sortArray(pizzas, (i) => i.updatedAt, Order.DESCENDING)?.map((p, i) => (
        <GridCol
          key={i}
          span={{ base: 12, xs: 6, sm: 4, md: options?.withAside ? 4 : 3 }}
        >
          <CardMenuMain props={p} />
        </GridCol>
      ))}
    </Grid> */}

      {!options?.filterBy && (
        <Box mb="xl">
          <Group gap="xs" align="center" mb="xs">
            <Title order={2} c="sec" fz="h2">
              Popular right now
            </Title>
            <Text c="dimmed" size="sm">
              Our top three. Start here if you are not sure.
            </Text>
          </Group>
          <Grid>
            {popularPizzas.map((p, i) => (
              <GridCol
                key={`popular-${p.id || i}`}
                span={{
                  base: 12,
                  xs: 6,
                  sm: 4,
                  md: options?.withAside ? 6 : 4,
                  lg: options?.withAside ? 4 : 3,
                }}
              >
                <CardMenuMain props={p} />
              </GridCol>
            ))}
          </Grid>
        </Box>
      )}

      {!options?.filterBy && (
        <Title order={2} c="sec" fz="h2" mt="xl" mb="md">
          All pizzas
        </Title>
      )}
      <Grid>
        {pizzas.map((p, i) => (
          <GridCol
            key={p.id || i} // Prefer p.id over index if available
            span={{
              base: 12,
              xs: 6,
              sm: 4,
              md: options?.withAside ? 6 : 4,
              lg: options?.withAside ? 4 : 3,
            }}
          >
            <CardMenuMain props={p} />
          </GridCol>
        ))}
      </Grid>
    </>
  );
}
