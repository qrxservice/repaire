import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  BD_DIVISIONS,
  districtsForDivision,
  upazilasForDistrict,
} from "@/lib/bd-locations";
import { useToast } from "@/hooks/use-toast";
import {
  useRegisterDriver,
  VEHICLE_TYPES,
  type VehicleType,
} from "@/lib/ambulance-api";
import {
  Ambulance,
  ChevronRight,
  ChevronLeft,
  User,
  FileText,
  Car,
  MapPin,
  CheckCircle,
  Eye,
  EyeOff,
  ArrowLeft,
  Shield,
  Clock,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    id: 0,
    label: "Personal Info",
    short: "Personal",
    icon: User,
    desc: "Your basic contact details",
  },
  {
    id: 1,
    label: "Identity",
    short: "Identity",
    icon: FileText,
    desc: "NID & verification docs",
  },
  {
    id: 2,
    label: "Driving Licence",
    short: "Licence",
    icon: FileText,
    desc: "Licence details & photo",
  },
  {
    id: 3,
    label: "Ambulance",
    short: "Vehicle",
    icon: Car,
    desc: "Vehicle registration info",
  },
  {
    id: 4,
    label: "Coverage Area",
    short: "Coverage",
    icon: MapPin,
    desc: "Where you operate",
  },
];

export default function DriverRegisterPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const register = useRegisterDriver();
  const [step, setStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    dateOfBirth: "",
    address: "",
    profilePhoto: "",
    nidNumber: "",
    nidPhoto: "",
    nidBackPhoto: "",
    selfiePhoto: "",
    licenceNumber: "",
    licenceExpiry: "",
    licencePhoto: "",
    vehicleType: "basic" as VehicleType,
    registrationNumber: "",
    vehicleModel: "",
    vehiclePhoto: "",
    seatingCapacity: "",
    division: "",
    district: "",
    upazila: "",
    serviceRadius: "20",
  });

  const set =
    (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));
  const districtOptions = districtsForDivision(form.division);
  const upazilaOptions = upazilasForDistrict(form.district);

  const validateStep = (): boolean => {
    if (step === 0) {
      if (!form.name || !form.phone || !form.email || !form.password) {
        toast({
          title: "Required fields missing",
          description: "Please fill in all required fields.",
          variant: "destructive",
        });
        return false;
      }
      if (form.password.length < 6) {
        toast({
          title: "Password too short",
          description: "Password must be at least 6 characters.",
          variant: "destructive",
        });
        return false;
      }
    }
    if (step === 3 && !form.registrationNumber) {
      toast({
        title: "Registration number required",
        description: "Please enter your vehicle registration number.",
        variant: "destructive",
      });
      return false;
    }
    return true;
  };

  const next = () => {
    if (validateStep()) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const handleSubmit = () => {
    if (!validateStep()) return;
    register.mutate(
      {
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        dateOfBirth: form.dateOfBirth,
        address: form.address,
        profilePhoto: form.profilePhoto,
        nidNumber: form.nidNumber,
        nidPhoto: form.nidPhoto,
        nidBackPhoto: form.nidBackPhoto,
        selfiePhoto: form.selfiePhoto,
        licenceNumber: form.licenceNumber,
        licenceExpiry: form.licenceExpiry,
        licencePhoto: form.licencePhoto,
        vehicleType: form.vehicleType,
        registrationNumber: form.registrationNumber,
        model: form.vehicleModel,
        vehiclePhoto: form.vehiclePhoto,
        seatingCapacity: form.seatingCapacity,
        division: form.division,
        district: form.district,
        upazila: form.upazila,
        serviceRadius: form.serviceRadius,
      },
      {
        onSuccess: () => {
          toast({
            title: "Application submitted!",
            description:
              "Your application is under review. We'll notify you soon.",
          });
          navigate("/driver/pending");
        },
        onError: (err: any) =>
          toast({
            title: "Submission failed",
            description: err.message,
            variant: "destructive",
          }),
      },
    );
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Left hero panel ── */}
      <div className="hidden lg:flex lg:w-[38%] bg-[#0f172a] flex-col justify-between p-10 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #ef4444 1px, transparent 0)`,
            backgroundSize: "40px 40px",
          }}
        />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Logo */}
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="p-2 bg-red-600 rounded-xl">
              <Ambulance className="h-5 w-5 text-white" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">
              QRX
            </span>
            <ArrowLeft className="h-4 w-4 text-slate-500 group-hover:text-slate-300 transition-colors ml-1" />
          </Link>
        </div>

        {/* Step sidebar */}
        <div className="relative z-10 space-y-2">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest mb-5">
            Application Steps
          </p>
          {STEPS.map((s) => (
            <div
              key={s.id}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl transition-all",
                s.id === step
                  ? "bg-white/10 border border-white/15"
                  : s.id < step
                    ? "opacity-70"
                    : "opacity-30",
              )}
            >
              <div
                className={cn(
                  "w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold",
                  s.id < step
                    ? "bg-emerald-500 text-white"
                    : s.id === step
                      ? "bg-red-600 text-white"
                      : "bg-white/10 text-slate-400",
                )}
              >
                {s.id < step ? (
                  <CheckCircle className="h-3.5 w-3.5" />
                ) : (
                  s.id + 1
                )}
              </div>
              <div>
                <p
                  className={cn(
                    "text-sm font-medium",
                    s.id === step ? "text-white" : "text-slate-400",
                  )}
                >
                  {s.label}
                </p>
                <p className="text-slate-600 text-xs">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Trust badges */}
        <div className="relative z-10 space-y-3">
          {[
            { icon: Shield, text: "Your data is encrypted & secure" },
            { icon: Clock, text: "Approval within 24–48 hours" },
            { icon: Star, text: "Top-rated drivers earn more" },
          ].map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-2.5 text-slate-500 text-xs"
            >
              <Icon className="h-3.5 w-3.5 text-slate-600 flex-shrink-0" />
              {text}
            </div>
          ))}
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-950 overflow-y-auto">
        {/* Mobile header */}
        <div className="lg:hidden flex items-center gap-3 p-5 border-b border-slate-100 dark:border-slate-800">
          <div className="p-2 bg-red-600 rounded-xl">
            <Ambulance className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-slate-900 dark:text-white">
            Driver Registration
          </span>
        </div>

        <div className="flex-1 flex flex-col justify-center px-6 py-10 max-w-xl mx-auto w-full">
          {/* Progress bar (mobile) */}
          <div className="lg:hidden mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500">
                Step {step + 1} of {STEPS.length}
              </span>
              <span className="text-xs font-semibold text-red-600">
                {STEPS[step].label}
              </span>
            </div>
            <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-red-600 rounded-full transition-all duration-300"
                style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Section header */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-1">
              {(() => {
                const Icon = STEPS[step].icon;
                return <Icon className="h-4 w-4 text-red-500" />;
              })()}
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {STEPS[step].label}
              </h2>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              {STEPS[step].desc}
            </p>
          </div>

          {/* ── Step forms ── */}

          {/* Step 0 — Personal */}
          {step === 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Full Name" required>
                  <Input
                    placeholder="Your full name"
                    value={form.name}
                    onChange={set("name")}
                  />
                </Field>
                <Field label="Mobile Number" required>
                  <Input
                    placeholder="+880 1X-XXXX-XXXX"
                    value={form.phone}
                    onChange={set("phone")}
                  />
                </Field>
              </div>
              <Field label="Email Address" required>
                <Input
                  type="email"
                  placeholder="driver@example.com"
                  value={form.email}
                  onChange={set("email")}
                />
              </Field>
              <Field label="Password" required hint="Minimum 6 characters">
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={form.password}
                    onChange={set("password")}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Date of Birth">
                  <Input
                    type="date"
                    value={form.dateOfBirth}
                    onChange={set("dateOfBirth")}
                  />
                </Field>
                <Field label="Profile Photo URL">
                  <Input
                    placeholder="https://..."
                    value={form.profilePhoto}
                    onChange={set("profilePhoto")}
                  />
                </Field>
              </div>
              <Field label="Home Address">
                <Input
                  placeholder="Your residential address"
                  value={form.address}
                  onChange={set("address")}
                />
              </Field>
            </div>
          )}

          {/* Step 1 — Identity */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/40 rounded-xl text-sm">
                <Shield className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                <p className="text-blue-700 dark:text-blue-300">
                  Upload photos to any image host (e.g. imgbb.com) and paste the
                  URL below. Accepted: JPG, PNG.
                </p>
              </div>
              <Field label="National ID (NID) Number">
                <Input
                  placeholder="Enter your NID number"
                  value={form.nidNumber}
                  onChange={set("nidNumber")}
                />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="NID Front Photo URL">
                  <Input
                    placeholder="https://... (front)"
                    value={form.nidPhoto}
                    onChange={set("nidPhoto")}
                  />
                </Field>
                <Field label="NID Back Photo URL">
                  <Input
                    placeholder="https://... (back)"
                    value={form.nidBackPhoto}
                    onChange={set("nidBackPhoto")}
                  />
                </Field>
              </div>
              <Field
                label="Selfie with NID"
                hint="Hold your NID card next to your face"
              >
                <Input
                  placeholder="https://... (selfie holding NID)"
                  value={form.selfiePhoto}
                  onChange={set("selfiePhoto")}
                />
              </Field>
            </div>
          )}

          {/* Step 2 — Licence */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Licence Number">
                  <Input
                    placeholder="DL-XXXXXXXX"
                    value={form.licenceNumber}
                    onChange={set("licenceNumber")}
                  />
                </Field>
                <Field label="Expiry Date">
                  <Input
                    type="date"
                    value={form.licenceExpiry}
                    onChange={set("licenceExpiry")}
                  />
                </Field>
              </div>
              <Field
                label="Licence Photo URL"
                hint="Clear photo of your driving licence (front)"
              >
                <Input
                  placeholder="https://... (licence photo)"
                  value={form.licencePhoto}
                  onChange={set("licencePhoto")}
                />
              </Field>
            </div>
          )}

          {/* Step 3 — Vehicle */}
          {step === 3 && (
            <div className="space-y-4">
              <Field label="Ambulance Type" required>
                <Select
                  value={form.vehicleType}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, vehicleType: v as VehicleType }))
                  }
                >
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VEHICLE_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.icon} {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Registration Number" required>
                  <Input
                    placeholder="e.g. DHA-1234"
                    value={form.registrationNumber}
                    onChange={set("registrationNumber")}
                  />
                </Field>
                <Field label="Vehicle Model">
                  <Input
                    placeholder="e.g. Toyota HiAce"
                    value={form.vehicleModel}
                    onChange={set("vehicleModel")}
                  />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Seating Capacity">
                  <Input
                    type="number"
                    placeholder="e.g. 2"
                    min="1"
                    value={form.seatingCapacity}
                    onChange={set("seatingCapacity")}
                  />
                </Field>
                <Field label="Vehicle Photo URL">
                  <Input
                    placeholder="https://..."
                    value={form.vehiclePhoto}
                    onChange={set("vehiclePhoto")}
                  />
                </Field>
              </div>
            </div>
          )}

          {/* Step 4 — Coverage */}
          {step === 4 && (
            <div className="space-y-4">
              <Field label="Division">
                <SearchableSelect
                  value={form.division}
                  onValueChange={(division) =>
                    setForm((f) => ({
                      ...f,
                      division,
                      district: "",
                      upazila: "",
                    }))
                  }
                  options={BD_DIVISIONS.map((division) => ({
                    value: division,
                    label: division,
                  }))}
                  placeholder="Select your division"
                  searchPlaceholder="Search divisions..."
                />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="District">
                  <SearchableSelect
                    value={form.district}
                    onValueChange={(district) =>
                      setForm((f) => ({
                        ...f,
                        district,
                        upazila: "",
                      }))
                    }
                    options={districtOptions.map((district) => ({
                      value: district,
                      label: district,
                    }))}
                    placeholder={
                      form.division
                        ? "Select district"
                        : "Select division first"
                    }
                    searchPlaceholder="Search districts..."
                    disabled={!form.division}
                  />
                </Field>
                <Field label="Upazila / Thana">
                  <SearchableSelect
                    value={form.upazila}
                    onValueChange={(upazila) =>
                      setForm((f) => ({ ...f, upazila }))
                    }
                    options={upazilaOptions.map((upazila) => ({
                      value: upazila,
                      label: upazila,
                    }))}
                    placeholder={
                      form.district
                        ? "Select upazila / thana"
                        : "Select district first"
                    }
                    searchPlaceholder="Search thanas / upazilas..."
                    disabled={!form.district}
                  />
                </Field>
              </div>
              <Field
                label="Service Radius (km)"
                hint="Maximum distance you'll travel for a pickup"
              >
                <Input
                  type="number"
                  placeholder="20"
                  min="1"
                  max="200"
                  value={form.serviceRadius}
                  onChange={set("serviceRadius")}
                />
              </Field>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3 mt-8">
            {step > 0 && (
              <Button
                variant="outline"
                className="flex-1 h-11 border-slate-200 dark:border-slate-700"
                onClick={back}
              >
                <ChevronLeft className="h-4 w-4 mr-1" /> Back
              </Button>
            )}
            {step < STEPS.length - 1 ? (
              <Button
                className="flex-1 h-11 bg-red-600 hover:bg-red-700 text-white font-semibold"
                onClick={next}
              >
                Continue <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Button
                className="flex-1 h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                onClick={handleSubmit}
                disabled={register.isPending}
              >
                {register.isPending ? "Submitting…" : "Submit Application"}
              </Button>
            )}
          </div>

          {step === 0 && (
            <p className="text-center text-sm text-slate-500 mt-4">
              Already registered?{" "}
              <Link
                href="/driver/login"
                className="text-red-600 hover:underline font-medium"
              >
                Sign in here
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Tiny helper ── */
function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-slate-700 dark:text-slate-300 text-sm font-medium">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </Label>
      {children}
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
