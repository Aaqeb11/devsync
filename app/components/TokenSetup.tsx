import { Dispatch, SetStateAction } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { KeyRound } from 'lucide-react';

interface TokenSetupProps {
  setToken: Dispatch<SetStateAction<string | null>>;
}

export default function TokenSetup({ setToken }: TokenSetupProps) {
  return (
    <Card className="w-full max-w-md mx-auto mt-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-primary" />
          API Authorization
        </CardTitle>
        <CardDescription>
          Provide your daily.dev token to fetch your personalized feed.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-1.5">
          <Input
            id="token"
            type="password"
            placeholder="Paste your daily.dev token here..."
            onChange={(e) => setToken(e.target.value)}
          />
        </div>
      </CardContent>
    </Card>
  );
}
