import BlogIndex, { blogMetadata, listAddresses } from "@/components/blog/BlogIndex";

type Props = { params: Promise<{ cat: string }> };

export async function generateStaticParams() {
  const list = (await listAddresses()).filter((a) => a.cat && a.page === 1);
  return list.length ? list.map((a) => ({ cat: a.cat })) : [{ cat: "none" }];
}

export const generateMetadata = async ({ params }: Props) => blogMetadata(await params);

export default function Page({ params }: Props) {
  return <BlogIndex params={params} />;
}
