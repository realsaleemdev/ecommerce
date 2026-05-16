import { Link } from "react-router-dom";
import { ArrowLeft, XCircle } from "lucide-react";

const PurchaseCancelPage = () => (
  <div className="flex min-h-[80vh] items-center justify-center px-4">
    <div className="rounded-lg bg-gray-800 w-full max-w-md p-8 text-center">
      <div className="mx-auto w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center">
        <XCircle className="h-10 w-10 text-red-400" />
      </div>
      <h1 className="mt-4 text-2xl font-bold text-white">
        Purchase Cancelled
      </h1>
      <p className="mt-2 text-gray-400">
        Your order was cancelled. No charges have been made.
      </p>
      <p className="mt-2 text-sm text-gray-500">
        If you encountered any issues during the checkout process, please don't
        hesitate to contact our support team.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center rounded-md border border-gray-600 px-4 py-2.5 text-gray-300 hover:bg-gray-700 transition-colors"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Return to Shop
      </Link>
    </div>
  </div>
);

export default PurchaseCancelPage;
