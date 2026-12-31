import { Suspense } from "react";
import Loading from "../../loading";
import CategoryView from "./category-view";

type Props = { params: Promise<{ slug: string }> };

export default function CategoryPage({ params }: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }: Props) {
  const { slug } = await params;
  return <CategoryView slug={slug} />;
}
