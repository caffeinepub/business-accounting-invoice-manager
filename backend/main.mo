import Time "mo:core/Time";
import List "mo:core/List";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Blob "mo:core/Blob";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";

actor {
  // Types
  type Client = {
    id : Nat;
    fullName : Text;
    companyName : Text;
    email : Text;
    phone : Text;
    billingAddress : Address;
    taxId : Text;
  };

  type Address = {
    street : Text;
    city : Text;
    state : Text;
    zip : Text;
    country : Text;
  };

  type Invoice = {
    id : Nat;
    clientId : Nat;
    issueDate : Time.Time;
    dueDate : Time.Time;
    lineItems : [LineItem];
    subtotal : Nat;
    taxRate : Nat;
    taxAmount : Nat;
    grandTotal : Nat;
    status : InvoiceStatus;
  };

  type LineItem = {
    description : Text;
    quantity : Nat;
    unitPrice : Nat;
    lineTotal : Nat;
  };

  type InvoiceStatus = {
    #draft;
    #sent;
    #paid;
    #overdue;
  };

  type Expense = {
    id : Nat;
    date : Time.Time;
    amount : Nat;
    category : ExpenseCategory;
    description : Text;
    receipt : ?Blob;
  };

  type ExpenseCategory = {
    #travel;
    #supplies;
    #software;
    #utilities;
    #other;
  };

  type FinancialReport = {
    totalRevenue : Nat;
    totalExpenses : Nat;
    netProfit : Nat;
    categoryBreakdown : ExpenseCategoryBreakdown;
  };

  type ExpenseCategoryBreakdown = {
    travel : Nat;
    supplies : Nat;
    software : Nat;
    utilities : Nat;
    other : Nat;
  };

  // Storage
  var nextClientId = 1;
  var nextInvoiceId = 1;
  var nextExpenseId = 1;

  let clients = Map.empty<Nat, Client>();
  let invoices = Map.empty<Nat, Invoice>();
  let expenses = Map.empty<Nat, Expense>();

  module Client {
    public func compare(x : Client, y : Client) : Order.Order {
      Nat.compare(x.id, y.id);
    };
  };

  module Invoice {
    public func compare(x : Invoice, y : Invoice) : Order.Order {
      Nat.compare(x.id, y.id);
    };
  };

  module Expense {
    public func compare(x : Expense, y : Expense) : Order.Order {
      Nat.compare(x.id, y.id);
    };
  };

  // Client Management
  public shared ({ caller }) func createClient(fullName : Text, companyName : Text, email : Text, phone : Text, billingAddress : Address, taxId : Text) : async Nat {
    let clientId = nextClientId;
    nextClientId += 1;

    let client : Client = {
      id = clientId;
      fullName;
      companyName;
      email;
      phone;
      billingAddress;
      taxId;
    };

    clients.add(clientId, client);
    clientId;
  };

  public query ({ caller }) func getClient(id : Nat) : async ?Client {
    clients.get(id);
  };

  // Invoicing
  public shared ({ caller }) func createInvoice(clientId : Nat, issueDate : Time.Time, dueDate : Time.Time, lineItems : [LineItem], taxRate : Nat) : async Nat {
    let invoiceId = nextInvoiceId;
    nextInvoiceId += 1;

    let subtotal = calcSubtotal(lineItems);
    let taxAmount = calcTax(subtotal, taxRate);
    let grandTotal = subtotal + taxAmount;

    let invoice : Invoice = {
      id = invoiceId;
      clientId;
      issueDate;
      dueDate;
      lineItems;
      subtotal;
      taxRate;
      taxAmount;
      grandTotal;
      status = #draft;
    };

    invoices.add(invoiceId, invoice);
    invoiceId;
  };

  public query ({ caller }) func getInvoice(id : Nat) : async ?Invoice {
    invoices.get(id);
  };

  // Expense Logging
  public shared ({ caller }) func createExpense(amount : Nat, category : ExpenseCategory, description : Text, receipt : ?Blob) : async Nat {
    let expenseId = nextExpenseId;
    nextExpenseId += 1;

    let expense : Expense = {
      id = expenseId;
      date = Time.now();
      amount;
      category;
      description;
      receipt;
    };

    expenses.add(expenseId, expense);
    expenseId;
  };

  func calcSubtotal(lineItems : [LineItem]) : Nat {
    var total = 0;
    for (item in lineItems.values()) {
      total += item.lineTotal;
    };
    total;
  };

  func calcTax(subtotal : Nat, taxRate : Nat) : Nat {
    (subtotal * taxRate) / 100;
  };
};
