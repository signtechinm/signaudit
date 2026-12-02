import { Save, Tags } from "lucide-react";
import Link from "next/link";

import { createGeneralReminderCategoryAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getGeneralReminderCategoriesForList, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ReminderCategoriesPage() {
  const categories = await getGeneralReminderCategoriesForList();

  return (
    <AppShell active="Reminders">
      <PageHeading
        title="Reminder Categories"
        description="Master categories such as domain expiry, hosting renewal, SSL expiry, and license renewal."
      />

      <Button asChild variant="outline">
        <Link href="/general-reminders">Back to Reminders</Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Tags className="size-4 text-teal-700" />
            Add Category
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createGeneralReminderCategoryAction} className="grid gap-4 md:grid-cols-2">
            <FormField label="Category Name" name="name" placeholder="Domain Expiry" required />
            <FormField label="Type" name="type" placeholder="Digital Asset" />
            <FormField label="Default Notification Days" name="defaultNotificationDays" type="number" />
            <SelectField
              label="Default Frequency"
              name="defaultFrequency"
              options={[
                { label: "Once", value: "ONCE" },
                { label: "Daily", value: "DAILY" },
                { label: "Weekly", value: "WEEKLY" },
                { label: "Monthly", value: "MONTHLY" },
                { label: "Yearly", value: "YEARLY" },
              ]}
              required
            />
            <div className="md:col-span-2">
              <TextareaField label="Description" name="description" />
            </div>
            <div className="md:col-span-2 md:flex md:justify-end">
              <Button type="submit">
                <Save />
                Save Category
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Category Master</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Name</th>
                <th className="py-3 font-medium">Type</th>
                <th className="py-3 font-medium">Notify</th>
                <th className="py-3 font-medium">Frequency</th>
                <th className="py-3 font-medium">Records</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {categories.map((category) => (
                <tr key={category.id}>
                  <td className="py-4 font-medium">{category.name}</td>
                  <td className="py-4">{category.type || "General"}</td>
                  <td className="py-4">{category.defaultNotificationDays} days</td>
                  <td className="py-4">{label(category.defaultFrequency)}</td>
                  <td className="py-4">{category.reminders.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
