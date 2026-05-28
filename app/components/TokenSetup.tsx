import { Dispatch, SetStateAction } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { KeyRound, Phone } from 'lucide-react';

interface TokenSetupProps {
  setToken: Dispatch<SetStateAction<string | null>>;
  setPhoneNumber: Dispatch<SetStateAction<string | null>>;
}

export default function TokenSetup({ setToken, setPhoneNumber }: TokenSetupProps) {
  return (
    <Card className="w-full max-w-md mx-auto mt-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-primary" />
          Settings
        </CardTitle>
        <CardDescription>
          Provide your daily.dev token and the phone number we should call with your digest.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-muted-foreground">daily.dev Token</label>
            <Input
              id="token"
              type="password"
              placeholder="Paste your daily.dev token here..."
              onChange={(e) => setToken(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-muted-foreground">Phone Number (E.164 format)</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="phone"
                type="tel"
                placeholder="+1234567890"
                className="pl-9"
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
