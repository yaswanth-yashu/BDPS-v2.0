import frappe
from frappe.custom.doctype.custom_field.custom_field import create_custom_fields

# Elevate privileges to bypass Guest restrictions
frappe.set_user("Administrator")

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
    },
    {
        "fieldname": "highest_qualification",
        "label": "Highest Qualification",
        "fieldtype": "Data",
        "insert_after": "onboarding_complete"
    },
    {
        "fieldname": "passing_year",
        "label": "Year of Passing",
        "fieldtype": "Data",
        "insert_after": "highest_qualification"
    },
    {
        "fieldname": "institution",
        "label": "Institution / University",
        "fieldtype": "Data",
        "insert_after": "passing_year"
    },
    {
        "fieldname": "dob",
        "label": "Date of Birth",
        "fieldtype": "Date",
        "insert_after": "institution"
    },
    {
        "fieldname": "gender",
        "label": "Gender",
        "fieldtype": "Select",
        "options": "Male\nFemale\nOther",
        "insert_after": "dob"
    }
]

custom_fields = {"User": []}
for f in fields_to_add:
    # Check if field exists natively in the core User DocType metadata
    has_meta_field = frappe.get_meta("User").has_field(f["fieldname"])
    
    # Check if physical SQL column exists
    has_column = frappe.db.has_column("User", f["fieldname"])
    if not has_column and not has_meta_field:
        # If column is missing, delete metadata record to force creation
        if frappe.db.exists("Custom Field", {"dt": "User", "fieldname": f["fieldname"]}):
            print(f"Deleting metadata for missing SQL column: {f['fieldname']}")
            frappe.db.delete("Custom Field", {"dt": "User", "fieldname": f["fieldname"]})
            frappe.db.commit()

    # Check if field has already been added as a Custom Field
    has_custom_field = frappe.db.exists("Custom Field", {"dt": "User", "fieldname": f["fieldname"]})
    
    if not has_meta_field and not has_custom_field:
        custom_fields["User"].append(f)
        print(f"Queued custom field: {f['fieldname']}")
    else:
        print(f"Skipping custom field (already exists): {f['fieldname']}")

if custom_fields["User"]:
    create_custom_fields(custom_fields)

frappe.clear_cache(doctype="User")
frappe.db.updatedb("User")
frappe.db.commit()
print("All custom fields successfully registered and database table synced!")
