"use client";

import type React from "react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Upload,
  Building,
  MapPin,
  Mail,
  Phone,
  Globe,
  Briefcase,
  FileText,
  Lock,
} from "lucide-react";
import Image from "next/image";

const CompanyForm = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    logo: null as File | null,
    companyName: "",
    address: "",
    email: "",
    phone: "",
    websiteUrl: "",
    industryType: "",
    description: "",
    password: "",
    confirmPassword: "",
  });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith("image/")) {
        setErrors((prev) => ({
          ...prev,
          logo: "Please upload a valid image file.",
        }));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          logo: "File size should be less than 5MB.",
        }));
        return;
      }
      setFormData({ ...formData, logo: file });
      setErrors((prev) => ({ ...prev, logo: "" }));

      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.companyName)
      newErrors.companyName = "Company name is required.";
    if (!formData.email) newErrors.email = "Email is required.";
    if (!formData.password) newErrors.password = "Password is required.";
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    const formSubmissionData = new FormData();
    formSubmissionData.append("logo", formData.logo!);
    formSubmissionData.append("companyName", formData.companyName);
    formSubmissionData.append("address", formData.address);
    formSubmissionData.append("email", formData.email);
    formSubmissionData.append("phone", formData.phone);
    formSubmissionData.append("websiteUrl", formData.websiteUrl);
    formSubmissionData.append("industryType", formData.industryType);
    formSubmissionData.append("description", formData.description);
    formSubmissionData.append("password", formData.password);

    try {
      const response = await fetch("/api/company", {
        method: "POST",
        body: formSubmissionData,
      });
      const result = await response.json();
      if (response.ok) {
        alert(result.message);
        router.push("/verify");
      } else {
        setErrors((prev) => ({ ...prev, form: result.message }));
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setErrors((prev) => ({
        ...prev,
        form: "An error occurred while submitting the form.",
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8 bg-gradient-to-br from-[#E5EAF5] to-[#A0D2EB] rounded-xl shadow-lg">
      <h2 className="text-3xl font-bold mb-6 text-[#494D5F] text-center">
        Company Registration
      </h2>
      <p className="text-[#494D5F] mb-8 text-center">
        Complete the form below to register your company
      </p>

      {errors.form && (
        <div className="mb-6 p-4 bg-[#FF6B6B] text-white rounded-lg">
          {errors.form}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-col items-center justify-center mb-8">
          <div className="relative w-32 h-32 mb-4">
            {previewUrl ? (
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-[#A0D2EB]">
                <Image
                  src={previewUrl || "/placeholder.svg"}
                  alt="Company logo preview"
                  className="w-full h-full object-cover"
                  height={128}
                  width={128}
                />
              </div>
            ) : (
              <div className="w-32 h-32 rounded-full bg-[#E5EAF5] flex items-center justify-center border-4 border-[#A0D2EB]">
                <Building className="w-12 h-12 text-[#494D5F]" />
              </div>
            )}
          </div>

          <label
            htmlFor="logo"
            className="flex items-center gap-2 px-4 py-2 bg-[#A0D2EB] hover:bg-cyan-300 text-white rounded-lg cursor-pointer transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Logo</span>
            <input
              type="file"
              name="logo"
              id="logo"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              required
            />
          </label>
          {errors.logo && (
            <p className="text-sm text-[#FF6B6B] mt-2">{errors.logo}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label
              className="flex items-center gap-2 text-sm font-medium text-[#494D5F]"
              htmlFor="companyName"
            >
              <Building className="w-4 h-4 text-[#A0D2EB]" />
              Company Name
            </label>
            <input
              type="text"
              name="companyName"
              id="companyName"
              value={formData.companyName}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg border border-[#A0D2EB] bg-white text-[#494D5F] focus:ring-2 focus:ring-[#A0D2EB] focus:border-transparent"
              placeholder="Enter company name"
              required
            />
            {errors.companyName && (
              <p className="text-sm text-[#FF6B6B]">{errors.companyName}</p>
            )}
          </div>

          <div className="space-y-2">
            <label
              className="flex items-center gap-2 text-sm font-medium text-[#494D5F]"
              htmlFor="address"
            >
              <MapPin className="w-4 h-4 text-[#A0D2EB]" />
              Company Address
            </label>
            <input
              type="text"
              name="address"
              id="address"
              value={formData.address}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg border border-[#A0D2EB] bg-white text-[#494D5F] focus:ring-2 focus:ring-[#A0D2EB] focus:border-transparent"
              placeholder="Enter address"
              required
            />
          </div>

          <div className="space-y-2">
            <label
              className="flex items-center gap-2 text-sm font-medium text-[#494D5F]"
              htmlFor="email"
            >
              <Mail className="w-4 h-4 text-[#A0D2EB]" />
              Company Email
            </label>
            <input
              type="email"
              name="email"
              id="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg border border-[#A0D2EB] bg-white text-[#494D5F] focus:ring-2 focus:ring-[#A0D2EB] focus:border-transparent"
              placeholder="Enter email"
              required
            />
            {errors.email && (
              <p className="text-sm text-[#FF6B6B]">{errors.email}</p>
            )}
          </div>

          <div className="space-y-2">
            <label
              className="flex items-center gap-2 text-sm font-medium text-[#494D5F]"
              htmlFor="phone"
            >
              <Phone className="w-4 h-4 text-[#A0D2EB]" />
              Company Phone
            </label>
            <input
              type="text"
              name="phone"
              id="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg border border-[#A0D2EB] bg-white text-[#494D5F] focus:ring-2 focus:ring-[#A0D2EB] focus:border-transparent"
              placeholder="Enter phone number"
              required
            />
          </div>

          <div className="space-y-2">
            <label
              className="flex items-center gap-2 text-sm font-medium text-[#494D5F]"
              htmlFor="websiteUrl"
            >
              <Globe className="w-4 h-4 text-[#A0D2EB]" />
              Company Website URL
            </label>
            <input
              type="url"
              name="websiteUrl"
              id="websiteUrl"
              value={formData.websiteUrl}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg border border-[#A0D2EB] bg-white text-[#494D5F] focus:ring-2 focus:ring-[#A0D2EB] focus:border-transparent"
              placeholder="Enter website URL"
            />
          </div>

          <div className="space-y-2">
            <label
              className="flex items-center gap-2 text-sm font-medium text-[#494D5F]"
              htmlFor="industryType"
            >
              <Briefcase className="w-4 h-4 text-[#A0D2EB]" />
              Company Type
            </label>
            <input
              type="text"
              name="industryType"
              id="industryType"
              value={formData.industryType}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg border border-[#A0D2EB] bg-white text-[#494D5F] focus:ring-2 focus:ring-[#A0D2EB] focus:border-transparent"
              placeholder="Enter company type"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label
            className="flex items-center gap-2 text-sm font-medium text-[#494D5F]"
            htmlFor="description"
          >
            <FileText className="w-4 h-4 text-[#A0D2EB]" />
            Company Description
          </label>
          <textarea
            name="description"
            id="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg border border-[#A0D2EB] bg-white text-[#494D5F] focus:ring-2 focus:ring-[#A0D2EB] focus:border-transparent"
            placeholder="Enter description"
            rows={4}
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label
              className="flex items-center gap-2 text-sm font-medium text-[#494D5F]"
              htmlFor="password"
            >
              <Lock className="w-4 h-4 text-[#A0D2EB]" />
              Password
            </label>
            <input
              type="password"
              name="password"
              id="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg border border-[#A0D2EB] bg-white text-[#494D5F] focus:ring-2 focus:ring-[#A0D2EB] focus:border-transparent"
              placeholder="Enter password"
              required
            />
            {errors.password && (
              <p className="text-sm text-[#FF6B6B]">{errors.password}</p>
            )}
          </div>

          <div className="space-y-2">
            <label
              className="flex items-center gap-2 text-sm font-medium text-[#494D5F]"
              htmlFor="confirmPassword"
            >
              <Lock className="w-4 h-4 text-[#A0D2EB]" />
              Confirm Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              id="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg border border-[#A0D2EB] bg-white text-[#494D5F] focus:ring-2 focus:ring-[#A0D2EB] focus:border-transparent"
              placeholder="Confirm password"
              required
            />
            {errors.confirmPassword && (
              <p className="text-sm text-[#FF6B6B]">{errors.confirmPassword}</p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 px-4 mt-8 bg-[#A0D2EB] text-white rounded-lg hover:bg-cyan-300 transition duration-300 font-medium text-lg shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Submitting..." : "Register Company"}
        </button>
      </form>
    </div>
  );
};

export default CompanyForm;