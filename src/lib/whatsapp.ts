import { formatCurrencyBRL } from "@/lib/format";
import { type BagItem, type DeliveryMethod } from "@/store/use-bag-store";

export const WHATSAPP_FALLBACK_NUMBER = "5500000000000";

export const DELIVERY_METHOD_LABELS: Record<DeliveryMethod, string> = {
  retirada: "Retirada no local",
  entrega: "Entrega a combinar",
};

/**
 * Gera URL universal do WhatsApp compatível com o WebView interno do Instagram.
 * Nunca utiliza o esquema `whatsapp://`, conforme diretrizes de AGENTS.md.
 */
export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const digitsOnly = phoneNumber.replace(/\D/g, "") || WHATSAPP_FALLBACK_NUMBER;
  const normalizedPhone = digitsOnly.startsWith("55")
    ? digitsOnly
    : `55${digitsOnly}`;

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

export interface WhatsAppOrderPayload {
  items: BagItem[];
  deliveryMethod: DeliveryMethod;
  notes?: string;
  totalInCents: number;
  welcomeMessage?: string;
}

/**
 * Monta a mensagem estruturada do pedido da sacola para envio no WhatsApp,
 * iniciando com a `welcome_message` configurada em `store_settings`.
 */
export function formatWhatsAppOrderMessage({
  items,
  deliveryMethod,
  notes,
  totalInCents,
  welcomeMessage,
}: WhatsAppOrderPayload): string {
  const greeting =
    welcomeMessage?.trim() ||
    "Olá, Poki 3D! Gostaria de fazer o seguinte pedido:";

  const lines: string[] = [greeting, ""];

  for (const item of items) {
    const itemTotal = formatCurrencyBRL(item.priceInCents * item.quantity);
    lines.push(
      `*${item.quantity}x ${item.name}* (${item.variation}) - ${itemTotal}`
    );
  }

  lines.push("");
  lines.push(
    `*Forma de recebimento:* ${DELIVERY_METHOD_LABELS[deliveryMethod]}`
  );

  const trimmedNotes = notes?.trim();
  if (trimmedNotes) {
    lines.push(`*Observações:* ${trimmedNotes}`);
  }

  lines.push("");
  lines.push(`*Total estimado:* ${formatCurrencyBRL(totalInCents)}`);

  return lines.join("\n");
}

/**
 * Retorna a URL universal `https://wa.me/...` para finalizar o pedido no WhatsApp.
 */
export function buildWhatsAppOrderUrl(
  payload: WhatsAppOrderPayload,
  phoneNumber: string = WHATSAPP_FALLBACK_NUMBER
): string {
  const message = formatWhatsAppOrderMessage(payload);
  return buildWhatsAppUrl(phoneNumber, message);
}
