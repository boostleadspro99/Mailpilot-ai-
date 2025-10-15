import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

export default function SettingsPage() {
    return (
        <div className="h-full overflow-y-auto p-6 md:p-8">
            <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground">Manage your MailPilot AI preferences.</p>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Automation</CardTitle>
                    <CardDescription>Control how AI interacts with your inbox.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                            <Label htmlFor="auto-send" className="text-base">
                                Automatic Sending
                            </Label>
                            <p className="text-sm text-muted-foreground">
                                Automatically send AI-generated responses without manual approval.
                            </p>
                        </div>
                        <Switch id="auto-send" disabled />
                    </div>
                    <p className="text-sm text-muted-foreground px-1">More automation settings coming soon!</p>
                </CardContent>
            </Card>
        </div>
    );
}
