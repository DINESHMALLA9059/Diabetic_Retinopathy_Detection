import ImageUpload from "../components/ImageUpload";

interface HomeProps {
  backendOnline: boolean | null;
}

function Home({ backendOnline }: HomeProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-20">
      {/* Hero */}
      <div className="text-center mb-12 animate-in">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-100">
          Diabetic Retinopathy
          <span className="text-gradient"> Detection</span>
        </h2>
        <p className="mt-3 text-sm sm:text-base text-zinc-500 max-w-lg mx-auto">
          Upload a retinal fundus image for AI-powered screening using EfficientNet-B0
        </p>
      </div>

      {/* Upload Card */}
      <div className="animate-in-delay-1">
        <ImageUpload backendOnline={backendOnline} />
      </div>

      {/* Disclaimer */}
      <div className="mt-8 animate-in-delay-3">
        <p className="text-[11px] text-zinc-600 text-center max-w-lg mx-auto leading-relaxed">
          This AI screening tool is for informational purposes only and does not replace professional medical evaluation.
          Always consult a qualified ophthalmologist for diagnosis and treatment.
        </p>
      </div>
    </div>
  );
}

export default Home;
