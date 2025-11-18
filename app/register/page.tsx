"use client";
import { Stepper } from '@/components/Stepper';
import { useState } from 'react';
import { registerFirm } from '@/lib/auth';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const schema = z.object({
  name: z.string().min(2),
  address: z.string().min(5),
  industry: z.string().min(2),
  email: z.string().email(),
  pan: z.string().min(10),
  tan: z.string().min(10),
  gstin: z.string().min(10),
  accountNumber: z.string().min(6),
  ifsc: z.string().min(4),
  password: z.string().min(8).regex(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).+$/, 'Must include upper, lower, digit'),
  pin: z.string().regex(/^\d{4}$/, 'PIN must be 4 digits'),
  q1: z.string().min(5), a1: z.string().min(2),
  q2: z.string().min(5), a2: z.string().min(2),
  q3: z.string().min(5), a3: z.string().min(2),
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const steps = ['Organization', 'Taxation', 'GST', 'Banking', 'Security'];
  const [step, setStep] = useState(0);
  const { register, handleSubmit, formState: { errors }, trigger, getValues } = useForm<FormData>({ resolver: zodResolver(schema), mode: 'onChange' });

  const next = async () => {
    const fieldsByStep = [
      ['name', 'address', 'industry', 'email'],
      ['pan', 'tan'],
      ['gstin'],
      ['accountNumber', 'ifsc'],
      ['password', 'pin', 'q1', 'a1', 'q2', 'a2', 'q3', 'a3']
    ] as const;
    const ok = await trigger(fieldsByStep[step] as any);
    if (!ok) return;
    if (step < steps.length - 1) setStep(step + 1);
  };

  const prev = () => setStep(Math.max(0, step - 1));

  const onSubmit = handleSubmit(async (data) => {
    await registerFirm({
      org: { name: data.name, address: data.address, industry: data.industry, email: data.email },
      tax: { pan: data.pan, tan: data.tan },
      gst: { gstin: data.gstin },
      bank: { accountNumber: data.accountNumber, ifsc: data.ifsc },
      auth: {
        password: data.password,
        pin: data.pin,
        security: [
          { question: data.q1, answer: data.a1 },
          { question: data.q2, answer: data.a2 },
          { question: data.q3, answer: data.a3 },
        ]
      }
    });
    window.location.href = '/dashboard';
  });

  return (
    <div className="container-page py-10">
      <div className="max-w-2xl mx-auto card">
        <div className="card-header">Firm Registration</div>
        <div className="card-body">
          <Stepper steps={steps} currentIndex={step} />
          <form className="space-y-6" onSubmit={onSubmit}>
            {step === 0 && (
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="label">Organization Name</label><input className="input" {...register('name')} />{errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}</div>
                <div><label className="label">Industry</label><input className="input" {...register('industry')} />{errors.industry && <p className="text-xs text-red-600">{errors.industry.message}</p>}</div>
                <div className="sm:col-span-2"><label className="label">Address</label><input className="input" {...register('address')} />{errors.address && <p className="text-xs text-red-600">{errors.address.message}</p>}</div>
                <div className="sm:col-span-2"><label className="label">Email</label><input type="email" className="input" {...register('email')} />{errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}</div>
              </div>
            )}
            {step === 1 && (
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="label">PAN</label><input className="input" {...register('pan')} />{errors.pan && <p className="text-xs text-red-600">{errors.pan.message}</p>}</div>
                <div><label className="label">TAN</label><input className="input" {...register('tan')} />{errors.tan && <p className="text-xs text-red-600">{errors.tan.message}</p>}</div>
              </div>
            )}
            {step === 2 && (
              <div>
                <label className="label">GSTIN</label>
                <input className="input" {...register('gstin')} />
                {errors.gstin && <p className="text-xs text-red-600">{errors.gstin.message}</p>}
              </div>
            )}
            {step === 3 && (
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="label">Account Number</label><input className="input" {...register('accountNumber')} />{errors.accountNumber && <p className="text-xs text-red-600">{errors.accountNumber.message}</p>}</div>
                <div><label className="label">IFSC Code</label><input className="input" {...register('ifsc')} />{errors.ifsc && <p className="text-xs text-red-600">{errors.ifsc.message}</p>}</div>
              </div>
            )}
            {step === 4 && (
              <div className="grid gap-4">
                <div><label className="label">Strong Password</label><input className="input" type="password" {...register('password')} placeholder="At least 8 chars, upper, lower, digit" />{errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}</div>
                <div><label className="label">4-digit PIN</label><input className="input" type="password" maxLength={4} inputMode="numeric" {...register('pin')} />{errors.pin && <p className="text-xs text-red-600">{errors.pin.message}</p>}</div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 font-medium text-slate-700">Security Questions</div>
                  <div><input className="input mb-2" placeholder="Question 1" {...register('q1')} /><input className="input" placeholder="Answer 1" {...register('a1')} /></div>
                  <div><input className="input mb-2" placeholder="Question 2" {...register('q2')} /><input className="input" placeholder="Answer 2" {...register('a2')} /></div>
                  <div><input className="input mb-2" placeholder="Question 3" {...register('q3')} /><input className="input" placeholder="Answer 3" {...register('a3')} /></div>
                </div>
              </div>
            )}
            <div className="flex justify-between pt-2">
              <button type="button" className="btn btn-secondary" onClick={prev} disabled={step===0}>Back</button>
              {step < steps.length - 1 ? (
                <button type="button" className="btn btn-primary" onClick={next}>Next</button>
              ) : (
                <button type="submit" className="btn btn-primary">Complete Registration</button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
