import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { AuthLayout } from '@/app/layouts/AuthLayout';
import { Form, FormField } from '@/components/form';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { EmailInput, OtpInput, PasswordInput } from '@/components/ui/fields';
import { appConfig } from '@/config/app.config';
import { ApiError } from '@/services/api-error';
import { useAuth } from '../hooks/auth-context';
import { authService, type LoginStep } from '../services/auth.service';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Inside GuestRoute, which opens the right page after signing in. */
export function LoginPage() {
  const [step, setStep] = useState<LoginStep | null>(null);
  const [problem, setProblem] = useState('');
  const restart = (message = '') => {
    setProblem(message);
    setStep(null);
  };
  return (
    <AuthLayout>
      <title>{`Sign in · ${appConfig.name}`}</title>
      {step ? <CodeStep step={step} onRestart={restart} /> : <PasswordStep problem={problem} onDone={setStep} />}
    </AuthLayout>
  );
}

function PasswordStep({ problem, onDone }: { problem: string; onDone: (step: LoginStep) => void }) {
  const form = useForm({ defaultValues: { email: '', password: '' } });
  return (
    <>
      <h1 className="text-xl font-semibold">Sign in to the owner console</h1>
      {problem && <Alert variant="warning" className="mt-3">{problem}</Alert>}
      <Form form={form} onSubmit={async (values) => onDone(await authService.login({ ...values, email: values.email.trim() }))} className="mt-4 gap-3">
        <FormField control={form.control} name="email" rules={{ required: 'Enter your email address', pattern: { value: EMAIL, message: 'Enter a valid email address' } }} render={(field) => <EmailInput {...field} showIcon clearable label="Email" hideLabel placeholder="you@company.com" autoComplete="username" required />} />
        <FormField control={form.control} name="password" rules={{ required: 'Enter your password' }} render={(field) => <PasswordInput {...field} showIcon label="Password" hideLabel placeholder="Password" autoComplete="current-password" required />} />
        <Button type="submit" fullWidth isLoading={form.formState.isSubmitting}>Next</Button>
      </Form>
    </>
  );
}

function CodeStep({ step: { loginToken, setup }, onRestart }: { step: LoginStep; onRestart: (message?: string) => void }) {
  const { signIn } = useAuth();
  const form = useForm({ defaultValues: { code: '' } });
  const submit = async ({ code }: { code: string }) => {
    try {
      await signIn(loginToken, code);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'SIGN_IN_EXPIRED') return onRestart(error.message);
      form.resetField('code');
      throw error;
    }
  };
  return (
    <>
      <h1 className="text-xl font-semibold">{setup ? 'Set up your authenticator app' : 'Enter your code'}</h1>
      {setup ? (
        <ol className="mt-3 flex list-decimal flex-col gap-3 ps-5 text-sm">
          <li>Open an authenticator app on your phone, such as Google Authenticator or Microsoft Authenticator.</li>
          <li>
            Add an account and scan this code.
            <QRCodeSVG value={setup.uri} size={176} marginSize={2} title="QR code for the authenticator app" className="mt-2 rounded-md border border-line" />
            <p className="mt-2 text-muted">Or type this key:</p>
            <p className="font-mono text-sm break-all">{setup.secret.match(/.{1,4}/g)?.join(' ')}</p>
          </li>
          <li>Enter the 6-digit code that the app shows.</li>
        </ol>
      ) : (
        <p className="mt-1 text-sm text-muted">Open your authenticator app and enter the 6-digit code for {appConfig.name}.</p>
      )}
      <Form form={form} onSubmit={submit} className="mt-4 gap-3">
        <FormField control={form.control} name="code" rules={{ required: 'Enter the 6-digit code', pattern: { value: /^\d{6}$/, message: 'Enter the 6-digit code' } }} render={(field) => <OtpInput {...field} label="Code" required />} />
        <Button type="submit" fullWidth isLoading={form.formState.isSubmitting}>Sign in</Button>
        <Button variant="link" fullWidth onClick={() => onRestart()}>Use another account</Button>
      </Form>
    </>
  );
}
