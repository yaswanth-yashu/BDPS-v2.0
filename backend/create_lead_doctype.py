import frappe

def create_lead_doctype():
    if frappe.db.exists("DocType", "LMS Lead"):
        print("LMS Lead DocType already exists, updating fields...")
        doc = frappe.get_doc("DocType", "LMS Lead")
    else:
        print("Creating LMS Lead DocType...")
        doc = frappe.new_doc("DocType")
        doc.name = "LMS Lead"
        doc.module = "LMS"
        doc.custom = 1
        doc.autoname = "hash"
        doc.fields = []

    # Schema definition for fields
    fields_to_add = [
        {"fieldname": "full_name", "label": "Full Name", "fieldtype": "Data", "reqd": 1, "in_list_view": 1},
        {"fieldname": "email", "label": "Email Address", "fieldtype": "Data", "reqd": 1, "in_list_view": 1},
        {"fieldname": "phone", "label": "Phone Number", "fieldtype": "Data", "reqd": 1, "in_list_view": 1},
        {"fieldname": "interested_course", "label": "Interested Course", "fieldtype": "Data", "in_list_view": 1},
        {"fieldname": "location", "label": "Location", "fieldtype": "Data", "in_list_view": 1},
        {"fieldname": "mode", "label": "Mode", "fieldtype": "Select", "options": "Online\nOffline", "default": "Online", "in_list_view": 1},
        {"fieldname": "message", "label": "Message", "fieldtype": "Small Text"},
        {"fieldname": "status", "label": "Status", "fieldtype": "Select", "options": "Pending\nContacted\nConverted", "default": "Pending", "in_list_view": 1},
        {"fieldname": "payment_collected", "label": "Payment Collected", "fieldtype": "Currency", "default": 0.0}
    ]

    existing_fields = {f.fieldname for f in doc.fields}
    for field_def in fields_to_add:
        if field_def["fieldname"] not in existing_fields:
            doc.append("fields", field_def)

    # Apply permissions
    doc.permissions = []
    doc.append("permissions", {
        "role": "System Manager",
        "read": 1, "write": 1, "create": 1, "delete": 1,
        "select": 1, "share": 1, "export": 1, "print": 1, "report": 1
    })
    doc.append("permissions", {
        "role": "Administrator",
        "read": 1, "write": 1, "create": 1, "delete": 1,
        "select": 1, "share": 1, "export": 1, "print": 1, "report": 1
    })

    doc.save(ignore_permissions=True)
    frappe.db.commit()
    print("LMS Lead DocType successfully configured!")

create_lead_doctype()
