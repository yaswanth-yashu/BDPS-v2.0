import frappe
from frappe.custom.doctype.custom_field.custom_field import create_custom_fields

print("Registering custom fields on User DocType...")

fields_to_add = [
    {
        "fieldname": "location",
        "label": "Location",
        "fieldtype": "Data",
        "insert_after": "email"
    },
    {
        "fieldname": "mode",
        "label": "Study Mode",
        "fieldtype": "Select",
        "options": "Online\nOffline",
        "insert_after": "location"
    },
    {
        "fieldname": "career_goal",
        "label": "Career Goal",
        "fieldtype": "Data",
        "insert_after": "mode"
    },
    {
        "fieldname": "background",
        "label": "Background",
        "fieldtype": "Text",
        "insert_after": "career_goal"
    },
    {
        "fieldname": "onboarding_complete",
        "label": "Onboarding Complete",
        "fieldtype": "Check",
        "default": "0",
        "insert_after": "background"
    }
]

custom_fields = {"User": []}
for f in fields_to_add:
    # Check if field exists natively in the core User DocType metadata
    has_meta_field = frappe.get_meta("User").has_field(f["fieldname"])
    # Check if field has already been added as a Custom Field
    has_custom_field = frappe.db.exists("Custom Field", {"dt": "User", "fieldname": f["fieldname"]})
    
    if not has_meta_field and not has_custom_field:
        custom_fields["User"].append(f)
        print(f"Queued custom field: {f['fieldname']}")
    else:
        print(f"Skipping custom field (already exists): {f['fieldname']}")

if custom_fields["User"]:
    create_custom_fields(custom_fields)
    frappe.db.commit()
    print("New custom fields successfully registered!")
else:
    print("All custom fields already exist. Nothing to register.")
