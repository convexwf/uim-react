export default function ConversationPage({ params }: { params: { id: string } }) {
  return <main><h1>会话 {params.id}</h1></main>;
}
