import { Mail, Clock, ShieldCheck, FileText } from "lucide-react";

export const metadata = {
  title: "DMCA Notice & Copyright Takedown Policy — GrabX",
  description: "Official DMCA copyright takedown procedure and 48-hour response commitment.",
};

export default function DmcaPage() {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="space-y-2 border-b border-border/60 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-xs font-semibold text-foreground/80 mb-2">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
          <span>Copyright Compliance</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-foreground">DMCA Copyright Policy</h1>
        <p className="text-sm text-muted-foreground">Digital Millennium Copyright Act Takedown Procedure</p>
      </div>

      <div className="space-y-6 text-foreground/90 text-sm sm:text-base leading-relaxed">
        <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 flex items-start gap-3">
          <Clock className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-white">48-Hour Response Commitment: </strong>
            GrabX strictly respects intellectual property rights and acts promptly upon receiving valid infringement notices under 17 U.S.C. § 512.
          </div>
        </div>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">Designated Copyright Agent</h2>
          <p>
            Please forward all official takedown notices directly to our designated copyright officer at:
          </p>
          <div className="p-4 rounded-xl bg-secondary/50 border border-border/70 font-mono text-sm space-y-1">
            <div className="font-bold text-foreground">GrabX DMCA Compliance Department</div>
            <div className="text-muted-foreground">Email: dmca@grabx.app</div>
            <div className="text-muted-foreground">Response Window: Under 48 hours</div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">Requirements for Valid DMCA Notice</h2>
          <p>
            To expedite resolution, your written notification must include:
          </p>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-muted-foreground">
            <li>Physical or electronic signature of the copyright holder or authorized representative.</li>
            <li>Specific identification of the copyrighted work claimed to have been infringed.</li>
            <li>The exact URL of the material on the source platform that you request to have blocked.</li>
            <li>Your contact information (name, mailing address, telephone number, and email address).</li>
            <li>A statement that you have a good faith belief that the use of the material is not authorized by the copyright owner, its agent, or the law.</li>
            <li>A statement made under penalty of perjury that the information provided is accurate.</li>
          </ol>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">Immediate Blocklist Action</h2>
          <p>
            Upon receipt of a verified DMCA notice, GrabX will immediately blacklist the specified URLs and hashes across all extractors and block any subsequent attempts to download that content.
          </p>
        </section>
      </div>
    </div>
  );
}
