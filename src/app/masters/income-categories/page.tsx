import { Save, Tags } from "lucide-react";

import { createIncomeCategoryAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { getIncomeCategoriesForList, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

const financeRoles = ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"] as const;

export default async function IncomeCategoriesPage() {
  await requireRole([...financeRoles]);
  const categories = await getIncomeCategoriesForList();

  return (
    <AppShell active="Income Categories">
      <PageHeading
        title="Income Categories"
        description="Create income categories and assign where each category applies."
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Tags className="size-4 text-teal-700" />
            Add Income Category
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createIncomeCategoryAction} className="grid gap-4 md:grid-cols-2">
            <FormField label="Category Name" name="name" placeholder="Enter category name" required />
            <SelectField
              label="Income Type"
              name="type"
              options={[
                { label: "Delivery", value: "DELIVERY" },
                { label: "Pickup", value: "PICKUP" },
                { label: "Both Delivery and Pickup", value: "BOTH" },
                { label: "Other", value: "OTHER" },
              ]}
              required
            />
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
        <CardHeader><CardTitle className="text-base">Income Category Master</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Category Name</th>
                <th className="py-3 font-medium">Income Type</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {categories.map((category) => (
                <tr key={category.id}>
                  <td className="py-4 font-medium">{category.name}</td>
                  <td className="py-4">{category.type === "BOTH" ? "Delivery and Pickup" : label(category.type)}</td>
                </tr>
              ))}
              {categories.length === 0 ? (
                <tr><td className="py-8 text-center text-muted-foreground" colSpan={2}>No income categories added yet.</td></tr>
              ) : null}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
