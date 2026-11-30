import React from "react";
import ContextWrapper from "../ContextWrapper";
import InnerPageWrapper from "../InnnerPageWrapper";
import { HomeHero } from "./Hero";
import { HomeCategories } from "./Categories";
import { OriginsBar } from "./OriginsBar";

export type CategoryCardMeta = {
  id_universo?: number | string;
  title: string;
  slug: string;
  gallery?: any[];
};

export type CategoryCard = {
  meta: CategoryCardMeta;
  productsCount: number;
};

type OriginItem = { id: string; label: string };

export type CharacterItem = {
  id: string;
  slug?: string;
  name: string;
  image?: string;
  universe?: string;
  href?: string;
};

interface Props {
  meta: any;
  categories: CategoryCard[];
  origins?: OriginItem[];
  characters?: CharacterItem[];
}

const HomePageWrapper: React.FC<Props> = ({
  meta,
  categories,
  origins = [],
}) => {
  return (
    <ContextWrapper>
      <InnerPageWrapper>
        <div className="pt-16"><OriginsBar items={origins} /></div>
        <HomeHero
          title={meta.hero_title}
          description={meta.hero_description}
          gallery={(meta as any).hero_gallery || [meta.hero_cover_image]}
          logo_dc3={(meta as any).logo_dc3}
        />



        <HomeCategories data={categories.slice(0, 12)} ctaTheme="orange" />

      </InnerPageWrapper>
    </ContextWrapper>
  );
};

export default HomePageWrapper;