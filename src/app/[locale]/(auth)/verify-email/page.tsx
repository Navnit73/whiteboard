import { Suspense } from "react";
import { VerifyEmailResult } from "@/components/auth/verify-email-result";
import { Card, CardContent } from "@/components/ui/card";

export default function VerifyEmailPage() {
  return (
    <Card>
      <CardContent>
        <Suspense>
          <VerifyEmailResult />
        </Suspense>
      </CardContent>
    </Card>
  );
}
