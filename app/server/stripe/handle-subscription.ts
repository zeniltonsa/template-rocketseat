import { db } from "@/app/lib/firebase";
import resend from "@/app/lib/resend";
import "server-only";

import Stripe from "stripe";

export async function handleStripeSubscription(event: Stripe.CheckoutSessionCompletedEvent) {

    if (event.data.object.payment_status === "paid") {
        console.log("Pagamento realizado com sucesso. Enviar um e-mail para liberar acesso");

        const metadata = event.data.object.metadata;
        const userEmail = event.data.object.customer_email || event.data.object.customer_details?.email;
        const userId = metadata?.userId;

        if (!userId || !userEmail) {
            console.log("User ID not or email found");
            return;
        }

        await db.collection("users").doc(userId).update({
            striperSubscription: event.data.object.subscription,
            subscriptionStatus: "active"
        });

        const { data, error } = await resend.emails.send({
            from: 'Acme <onboarding@resend.dev>',
            to: [userEmail],
            subject: 'Pagamento realizado com sucesso',
            text: 'Pagamento realizado com sucesso'
        })

        if (error) {
            console.error(error);
        }

        console.log(data);
    }
}