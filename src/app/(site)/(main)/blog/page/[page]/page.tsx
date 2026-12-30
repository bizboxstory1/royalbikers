import BlogIndex, { blogMetadata, listAddresses } from "@/components/blog/BlogIndex";

type Props = { params: Promise<{ page: string }> };

export async function generateStaticParams() {
  const list = (await listAddresses()).filter((a) => !a.cat && a.page > 1);
  return list.length ? list.map((a) => ({ page: String(a.page) })) : [{ page: "2" }];
}

export const generateMetadata = async ({ params }: Props) => blogMetadata(await params);

export default function Page({ params }: Props) {
  return <BlogIndex params={params} />;
}
