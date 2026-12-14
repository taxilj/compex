import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import RequestQuotePage from "./page";
import { ApiError } from "@/lib/api/client";
import { submitPublicLead, getBomCapability, uploadLeadBom, getLeadBomStatus } from "@/lib/api/leads";

vi.mock("@/lib/api/leads", () => ({
  submitPublicLead: vi.fn(),
  getBomCapability: vi.fn(),
  uploadLeadBom: vi.fn(),
  getLeadBomStatus: vi.fn(),
}));

function makeFile(name: string, sizeBytes: number, type = "text/csv"): File {
  return new File([new Uint8Array(sizeBytes)], name, { type });
}

function fillCompanyDetails() {
  fireEvent.change(screen.getByLabelText("Company Name"), { target: { value: "Acme Pvt Ltd" } });
  fireEvent.change(screen.getByLabelText("Contact Person"), { target: { value: "Asha Buyer" } });
  fireEvent.change(screen.getByLabelText("Business Email"), { target: { value: "asha@example.com" } });
  fireEvent.change(screen.getByLabelText("Phone"), { target: { value: "+91 98765 43210" } });
  fireEvent.change(screen.getByLabelText("Delivery City"), { target: { value: "Mumbai" } });
}

beforeEach(() => {
  vi.mocked(submitPublicLead).mockReset();
  vi.mocked(getBomCapability).mockReset();
  vi.mocked(uploadLeadBom).mockReset();
  vi.mocked(getLeadBomStatus).mockReset();
});

afterEach(() => {
  window.history.pushState({}, "", "/request-quote");
});

describe("BOM upload tab", () => {
  it("prefills a robotics product and preserves its sourcing details", async () => {
    window.history.pushState({}, "", "/request-quote?roboticsModel=Omnie&manufacturer=Gausium&category=Floor%20cleaning&description=AI-powered%20robot%20floor%20cleaner&capacity=Large%20commercial%20spaces&bestFor=Hotels%20and%20airports&specifications=Autonomous%20navigation%20%E2%80%A2%20Remote%20monitoring");

    render(<RequestQuotePage />);

    expect(await screen.findByText("Robotics product selected")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Omnie")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Gausium")).toBeInTheDocument();
    expect((screen.getByDisplayValue(/Category: Floor cleaning/) as HTMLInputElement).value).toContain("Operating capacity: Large commercial spaces");
    expect(screen.getByText("Best fit:")).toBeInTheDocument();
  });

  it("never silently drops a partially entered component line", async () => {
    render(<RequestQuotePage />);
    fillCompanyDetails();
    fireEvent.change(screen.getByLabelText("Part number for line 1"), { target: { value: "QA-COMPLETE-001" } });
    fireEvent.change(screen.getByLabelText("Quantity for line 1"), { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: "Add Another Component" }));
    fireEvent.change(screen.getByLabelText("Part number for line 2"), { target: { value: "QA-INCOMPLETE-002" } });
    fireEvent.submit(screen.getByRole("button", { name: "Submit Quote Enquiry" }).closest("form")!);
    expect(await screen.findByRole("alert")).toHaveTextContent("Complete or remove unfinished lines");
    expect(submitPublicLead).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Part number for line 2")).toHaveValue("QA-INCOMPLETE-002");
  });
  it("saves a manual enquiry without GSTIN or an account and reuses the request key after failure", async () => {
    vi.mocked(submitPublicLead).mockRejectedValueOnce(new Error("synthetic connection failure")).mockResolvedValueOnce({ id: "lead-manual", referenceNumber: "ENQ-QA-001", source: "REQUEST_QUOTE" });
    render(<RequestQuotePage />);
    fillCompanyDetails();
    fireEvent.change(screen.getByLabelText("Part number for line 1"), { target: { value: "QA-MANUAL-001" } });
    fireEvent.change(screen.getByLabelText("Quantity for line 1"), { target: { value: "7" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit Quote Enquiry" }));
    await screen.findByRole("alert");
    const requestKey = vi.mocked(submitPublicLead).mock.calls[0][1];
    fireEvent.click(screen.getByRole("button", { name: "Submit Quote Enquiry" }));
    await screen.findByText("Enquiry Received");
    expect(vi.mocked(submitPublicLead).mock.calls[1][1]).toBe(requestKey);
    expect(submitPublicLead).toHaveBeenLastCalledWith(expect.objectContaining({ source: "REQUEST_QUOTE", companyName: "Acme Pvt Ltd", deliveryLocation: "Mumbai", items: [expect.objectContaining({ mpn: "QA-MANUAL-001", quantity: 7 })] }), requestKey);
  });
  it("checks real backend capability instead of showing a hardcoded unavailable message", async () => {
    vi.mocked(getBomCapability).mockResolvedValue({ available: true });
    render(<RequestQuotePage />);

    fireEvent.click(screen.getByRole("button", { name: "BOM Enquiry" }));

    await waitFor(() => expect(getBomCapability).toHaveBeenCalled());
    expect(screen.queryByText(/durable document storage has not been verified/i)).not.toBeInTheDocument();
    await screen.findByText(/Click to browse or drag and drop/);
  });

  it("shows an honest degraded message (not a fake permanent one) when capability is really unavailable", async () => {
    vi.mocked(getBomCapability).mockResolvedValue({ available: false });
    render(<RequestQuotePage />);

    fireEvent.click(screen.getByRole("button", { name: "BOM Enquiry" }));

    expect(await screen.findByText(/Secure file upload is temporarily unavailable/i)).toBeInTheDocument();
  });

  it("lets the visitor re-check capability and enables upload once processing recovers", async () => {
    vi.mocked(getBomCapability).mockResolvedValueOnce({ available: false }).mockResolvedValueOnce({ available: true });
    render(<RequestQuotePage />);
    fireEvent.click(screen.getByRole("button", { name: "BOM Enquiry" }));

    fireEvent.click(await screen.findByRole("button", { name: "Check again" }));

    await waitFor(() => expect(getBomCapability).toHaveBeenCalledTimes(2));
    expect(await screen.findByText(/Click to browse or drag and drop/)).toBeInTheDocument();
    expect(screen.queryByText(/Secure file upload is temporarily unavailable/i)).not.toBeInTheDocument();
  });

  it("pending upload: shows the saved-and-will-retry message and a one-click retry that re-sends the same file", async () => {
    vi.mocked(getBomCapability).mockResolvedValue({ available: true });
    vi.mocked(submitPublicLead).mockResolvedValue({ id: "lead-1", referenceNumber: "RFQ-2026-000003", source: "BOM" });
    vi.mocked(uploadLeadBom)
      .mockRejectedValueOnce(new ApiError(503, "SERVICE_UNAVAILABLE", "Your BOM file was saved, but processing is temporarily unavailable. It will be processed automatically once the service recovers; you can also retry in a few minutes."))
      .mockResolvedValueOnce({ documentId: "doc-1", fileName: "bom.csv", processingStatus: "COMPLETED", processingError: null, fileSizeBytes: 2048, validItemCount: 12, duplicate: true });

    render(<RequestQuotePage />);
    fireEvent.click(screen.getByRole("button", { name: "BOM Enquiry" }));
    await screen.findByText(/Click to browse or drag and drop/);
    fillCompanyDetails();
    const file = makeFile("bom.csv", 2048);
    fireEvent.change(document.querySelector('input[type="file"]')!, { target: { files: [file] } });
    await screen.findByText("bom.csv");
    fireEvent.click(screen.getByRole("button", { name: "Send BOM Enquiry" }));

    await screen.findByText("Enquiry Received");
    expect(await screen.findByText(/Your BOM file was saved, but processing is temporarily unavailable/)).toBeInTheDocument();
    expect(screen.queryByText(/BOM processed/)).not.toBeInTheDocument();
    expect(screen.queryByText("Retry upload")).not.toBeInTheDocument(); // no re-pick: the file was kept

    fireEvent.click(screen.getByRole("button", { name: "Retry processing" }));

    expect(await screen.findByText("BOM processed — 12 components identified.")).toBeInTheDocument();
    expect(uploadLeadBom).toHaveBeenCalledTimes(2);
    expect(vi.mocked(uploadLeadBom).mock.calls[1]).toEqual(["lead-1", file]);
  });

  it("rejects an unsupported file extension client-side without uploading anything", async () => {
    vi.mocked(getBomCapability).mockResolvedValue({ available: true });
    render(<RequestQuotePage />);
    fireEvent.click(screen.getByRole("button", { name: "BOM Enquiry" }));
    await screen.findByText(/Click to browse or drag and drop/);

    const input = document.querySelector('input[type="file"]')!;
    fireEvent.change(input, { target: { files: [makeFile("bom.pdf", 1000, "application/pdf")] } });

    expect(await screen.findByText("Only .xlsx and .csv files are supported.")).toBeInTheDocument();
    expect(screen.queryByText("bom.pdf")).not.toBeInTheDocument();
  });

  it("rejects a file over the 10 MB limit client-side", async () => {
    vi.mocked(getBomCapability).mockResolvedValue({ available: true });
    render(<RequestQuotePage />);
    fireEvent.click(screen.getByRole("button", { name: "BOM Enquiry" }));
    await screen.findByText(/Click to browse or drag and drop/);

    const input = document.querySelector('input[type="file"]')!;
    fireEvent.change(input, { target: { files: [makeFile("big.csv", 10 * 1024 * 1024 + 1)] } });

    expect(await screen.findByText("File exceeds the 10 MB limit.")).toBeInTheDocument();
  });

  it("shows the selected file's name/size with a remove option", async () => {
    vi.mocked(getBomCapability).mockResolvedValue({ available: true });
    render(<RequestQuotePage />);
    fireEvent.click(screen.getByRole("button", { name: "BOM Enquiry" }));
    await screen.findByText(/Click to browse or drag and drop/);

    const input = document.querySelector('input[type="file"]')!;
    fireEvent.change(input, { target: { files: [makeFile("bom.csv", 2048)] } });

    expect(await screen.findByText("bom.csv")).toBeInTheDocument();
    expect(screen.getByText("2.0 KB")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Remove selected file" }));
    expect(screen.queryByText("bom.csv")).not.toBeInTheDocument();
  });

  it("never claims success before upload+processing complete, then shows the real parsed line-item count", async () => {
    vi.mocked(getBomCapability).mockResolvedValue({ available: true });
    vi.mocked(submitPublicLead).mockResolvedValue({ id: "lead-1", referenceNumber: "ENQ-2026-000001", source: "BOM" });
    vi.mocked(uploadLeadBom).mockResolvedValue({
      documentId: "doc-1", fileName: "bom.csv", processingStatus: "COMPLETED", processingError: null, fileSizeBytes: 2048, validItemCount: 12, duplicate: false,
    });

    render(<RequestQuotePage />);
    fireEvent.click(screen.getByRole("button", { name: "BOM Enquiry" }));
    await screen.findByText(/Click to browse or drag and drop/);
    fillCompanyDetails();

    const input = document.querySelector('input[type="file"]')!;
    fireEvent.change(input, { target: { files: [makeFile("bom.csv", 2048)] } });
    await screen.findByText("bom.csv");

    fireEvent.click(screen.getByRole("button", { name: "Send BOM Enquiry" }));

    await screen.findByText("Enquiry Received");
    expect(uploadLeadBom).toHaveBeenCalledWith("lead-1", expect.any(File));
    expect(await screen.findByText("BOM processed — 12 components identified.")).toBeInTheDocument();
  });

  it("polls processing status and shows an honest failure with a retry option, never a fake success", async () => {
    vi.mocked(getBomCapability).mockResolvedValue({ available: true });
    vi.mocked(submitPublicLead).mockResolvedValue({ id: "lead-1", referenceNumber: "ENQ-2026-000002", source: "BOM" });
    vi.mocked(uploadLeadBom).mockResolvedValue({
      documentId: "doc-1", fileName: "bad.csv", processingStatus: "UPLOADED", processingError: null, fileSizeBytes: 500, duplicate: false,
    });
    vi.mocked(getLeadBomStatus).mockResolvedValue({
      documentId: "doc-1", fileName: "bad.csv", processingStatus: "FAILED", processingError: "No valid rows found in BOM (mpn + quantity required)", fileSizeBytes: 500,
    });

    render(<RequestQuotePage />);
    fireEvent.click(screen.getByRole("button", { name: "BOM Enquiry" }));
    await screen.findByText(/Click to browse or drag and drop/);
    fillCompanyDetails();

    const input = document.querySelector('input[type="file"]')!;
    fireEvent.change(input, { target: { files: [makeFile("bad.csv", 500)] } });
    await screen.findByText("bad.csv");

    fireEvent.click(screen.getByRole("button", { name: "Send BOM Enquiry" }));

    await screen.findByText("Enquiry Received");
    expect(await screen.findByText("No valid rows found in BOM (mpn + quantity required)", {}, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByText("Retry upload")).toBeInTheDocument();
    expect(screen.queryByText(/BOM processed/)).not.toBeInTheDocument();
  }, 10000);

  it("disables the submit button while a submission is in flight to prevent duplicate enquiries", async () => {
    vi.mocked(getBomCapability).mockResolvedValue({ available: true });
    let resolveSubmit: (v: { id: string; referenceNumber: string; source: "BOM" }) => void;
    vi.mocked(submitPublicLead).mockReturnValue(new Promise((resolve) => { resolveSubmit = resolve; }));

    render(<RequestQuotePage />);
    fireEvent.click(screen.getByRole("button", { name: "BOM Enquiry" }));
    await screen.findByText(/Click to browse or drag and drop/);
    fillCompanyDetails();

    const submitButton = screen.getByRole("button", { name: "Send BOM Enquiry" });
    fireEvent.click(submitButton);

    expect(await screen.findByRole("button", { name: "Sending…" })).toBeDisabled();
    resolveSubmit!({ id: "lead-1", referenceNumber: "ENQ-2026-000003", source: "BOM" });
    await screen.findByText("Enquiry Received");
  });
});
