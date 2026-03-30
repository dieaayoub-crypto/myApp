import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import { AthkarCategoryScreen } from '@/components/layout/athkar-category-screen';

export default function DynamicAthkarScreen() {
  const params = useLocalSearchParams<{ slug?: string }>();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;

  if (!slug) {
    return null;
  }

  return <AthkarCategoryScreen categorySlug={slug} />;
}
