import { Package, ScanLine, LineChart, Globe, Zap, Settings } from "lucide-react";

const features = [
    {
        icon: <Package className="h-6 w-6 text-blue-400" />,
        title: "Smart Inventory",
        description: "Real-time stock tracking with predictive restocking alerts and multi-location support."
    },
    {
        icon: <ScanLine className="h-6 w-6 text-purple-400" />,
        title: "Lightning POS",
        description: "Process transactions in seconds. Supports all payment methods and digital receipts."
    },
    {
        icon: <LineChart className="h-6 w-6 text-emerald-400" />,
        title: "Deep Analytics",
        description: "Visualize sales trends, peak hours, and best-performing SKUs with beautiful charts."
    },
    {
        icon: <Globe className="h-6 w-6 text-indigo-400" />,
        title: "Omnichannel",
        description: "Seamlessly sync your physical store with your online presence in real-time."
    },
    {
        icon: <Zap className="h-6 w-6 text-amber-400" />,
        title: "Employee Mgmt",
        description: "Track performance, manage shifts, and set permission levels for your team."
    },
    {
        icon: <Settings className="h-6 w-6 text-rose-400" />,
        title: "Customizable",
        description: "Tailor the interface to your workflow. Dark mode, custom shortcuts, and more."
    }
];

export function Features() {
    return (
        <section id="features" className="py-24 bg-black/50 relative">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold mb-6">Foundations of <span className="text-gradient">Modern Retail</span></h2>
                    <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                        Built for speed, designed for elegance. Strido gives you the tools to scale your footwear business.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {features.map((feature, index) => (
                        <div key={index} className="group p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-blue-500/30 hover:bg-white/10 transition-all duration-300">
                            <div className="h-12 w-12 rounded-lg bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                {feature.icon}
                            </div>
                            <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                            <p className="text-muted-foreground leading-relaxed">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
