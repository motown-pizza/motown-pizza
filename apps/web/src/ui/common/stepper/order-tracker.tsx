'use client';

import React from 'react';
import { Badge, Box, Card, Flex, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import { IconCheck, IconFlame } from '@tabler/icons-react';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE } from '@repo/constants';
import { OrderStatus } from '@repo/types';

const steps: { enumStatus: string; label: string; desc: string }[] = [
  {
    enumStatus: OrderStatus.FINALIZED,
    label: 'Order received',
    desc: 'We have your order and payment',
  },
  {
    enumStatus: OrderStatus.PREPARING,
    label: 'Being prepared',
    desc: 'Our kitchen is making your pizza',
  },
  {
    enumStatus: OrderStatus.READY,
    label: 'Ready',
    desc: 'Your pizza is ready for dispatch',
  },
  {
    enumStatus: OrderStatus.OUT_FOR_DELIVERY,
    label: 'On the way',
    desc: 'Your rider is heading to you',
  },
  {
    enumStatus: OrderStatus.COMPLETED,
    label: 'Delivered',
    desc: 'Enjoy your meal',
  },
];

export default function OrderTracker({ activeStatus }: { activeStatus?: string }) {
  const activeIndex = activeStatus
    ? steps.findIndex((s) => s.enumStatus === activeStatus)
    : -1;

  return (
    <Card bg="var(--mantine-color-dark-8)" withBorder p="xl" radius="lg">
      <Flex justify="space-between" mb="xl">
        <Stack gap={0}>
          <Text c="dimmed" fz="sm">Estimated arrival</Text>
          <Title order={2} c="white" fz="2rem">About 25 minutes</Title>
        </Stack>
        <Badge color="green" variant="light" size="lg" radius="sm">On schedule</Badge>
      </Flex>

      <Stack gap={0}>
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          const status =
            activeIndex === -1
              ? 'pending'
              : index < activeIndex
              ? 'done'
              : index === activeIndex
              ? 'active'
              : 'pending';
          const color = status === 'done' ? 'green' : status === 'active' ? 'red' : 'dark.4';
          const Icon = status === 'done' ? IconCheck : status === 'active' ? IconFlame : null;

          return (
            <Flex key={step.label} align="flex-start" wrap="nowrap">
              <Stack align="center" gap={0}>
                <ThemeIcon color={color} size={ICON_WRAPPER_SIZE} radius="xl">
                  {Icon ? <Icon size={ICON_SIZE} stroke={ICON_STROKE_WIDTH} /> : null}
                </ThemeIcon>
                {!isLast && (
                  <Box w={2} h={50} bg={status === 'done' ? 'green' : 'var(--mantine-color-dark-6)'} my={4} />
                )}
              </Stack>
              <Stack gap={0} ml="md">
                <Text fw={600} c="white">{step.label}</Text>
                <Text fz="sm" c="dimmed">{step.desc}</Text>
              </Stack>
            </Flex>
          );
        })}
      </Stack>
    </Card>
  );
}
