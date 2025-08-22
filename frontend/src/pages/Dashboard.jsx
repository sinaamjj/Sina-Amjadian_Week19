import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ProductForm from "../components/ProductForm";
import {
  createProduct,
  fetchProducts,
  deleteProduct,
  updateProduct,
} from "../store/productsSlice";
import { toast } from "react-toastify";
import styles from "./Dashboard.module.css";
import { BiAlignRight, BiEdit, BiSearch, BiTrash } from "react-icons/bi";
import Close from "../img/Close.png";

function Dashboard() {
  const dispatch = useDispatch();
  const { items, status, error, totalPages } = useSelector(
    (state) => state.products
  );

  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [current, setCurrent] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");

  // useEffect(() => {
  //   dispatch(fetchProducts({ page, limit: 10 }));
  // }, [dispatch, page]);

  // useEffect(() => {
  //   const t = setTimeout(() => {
  //     dispatch(fetchProducts({ page, limit: 10, name: query || undefined }));
  //   }, 400);
  //   return () => clearTimeout(t);
  // }, [dispatch, page, query]);
  useEffect(() => {
    const t = setTimeout(() => {
      const q = query.trim();
      const params = { page, limit: 10 };
      if (q) params.name = q;
      dispatch(fetchProducts(params));
    }, 400);
    return () => clearTimeout(t);
  }, [dispatch, page, query]);

  useEffect(() => {
    if (status === "failed") {
      const msg = typeof error === "string" ? error : error?.message;
      if (msg) toast.error(msg);
    }
  }, [status, error]);

  if (status === "idle" || status === "loading") {
    return <p>در حال بارگذاری...</p>;
  }

  if (status === "failed") {
    return (
      <p style={{ color: "red" }}>
        {typeof error === "string" ? error : error?.message || "خطا"}
      </p>
    );
  }

  return (
    <div className={styles.container}>
      <div>
        <div className={styles.search}>
          <BiSearch className={styles.searchIcon} />
          <input
            placeholder="جستجو کالا"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      <div className={styles.title}>
        <div className={styles.titleRight}>
          <BiAlignRight />
          <h2>مدیریت کالا</h2>
        </div>
        <button
          className={`${styles.btn} ${styles.btnPrimary}`}
          onClick={() => setShowAdd(true)}
        >
          افزودن محصول
        </button>
      </div>

      {showAdd && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modal}>
            <h3>ایجاد محصول جدید</h3>
            <ProductForm
              key={showAdd ? "add-open" : "add-closed"}
              submitting={submitting}
              onSubmit={async (data) => {
                try {
                  setSubmitting(true);
                  const payload = {
                    name: data.name.trim(),
                    price: Number(data.price),
                    quantity: Number(data.inventory),
                  };
                  await dispatch(createProduct(payload)).unwrap();
                  await dispatch(fetchProducts()).unwrap();
                  toast.success("محصول با موفقیت اضافه شد");
                  setShowAdd(false);
                } catch (e) {
                  console.error(e);
                  const msg =
                    typeof e === "string"
                      ? e
                      : e?.message || "خطا در ایجاد محصول";
                  toast.error(msg);
                } finally {
                  setSubmitting(false);
                }
              }}
            />
          </div>
        </div>
      )}

      {showEdit && current && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modal}>
            <h3 className={styles.modalTitle}>ویرایش اطلاعات</h3>
            <ProductForm
              key={showEdit ? "edit-open" : "edit-closed"}
              submitting={submitting}
              defaultValues={{
                name: current.name,
                inventory: current.inventory,
                price: current.price,
              }}
              onSubmit={async (data) => {
                try {
                  setSubmitting(true);
                  const payload = {
                    name: data.name.trim(),
                    price: Number(data.price),
                    quantity: Number(data.inventory),
                  };
                  await dispatch(
                    updateProduct({
                      id: current.id ?? current.productId,
                      data: payload,
                    })
                  ).unwrap();
                  await dispatch(fetchProducts()).unwrap();
                  toast.info("محصول با موفقیت ویرایش شد");
                  setShowEdit(false);
                  setCurrent(null);
                } catch (e) {
                  console.error(e);
                  const msg =
                    typeof e === "string"
                      ? e
                      : e?.message || "خطا در ویرایش محصول";
                  toast.error(msg);
                } finally {
                  setSubmitting(false);
                }
              }}
            />
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modal}>
            <img src={Close} alt="" />
            <p className={styles.modalText}>
              آیا از حذف «{confirmDelete.name}» مطمئنید؟
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={async () => {
                  try {
                    const id = confirmDelete.id ?? confirmDelete.productId;
                    await dispatch(deleteProduct(id)).unwrap();
                    await dispatch(fetchProducts()).unwrap();
                    toast.error("محصول حذف شد");
                  } catch (e) {
                    console.error(e);
                    const msg =
                      typeof e === "string"
                        ? e
                        : e?.message || "خطا در حذف محصول";
                    toast.error(msg);
                  } finally {
                    setConfirmDelete(null);
                  }
                }}
                className={`${styles.btnModal} ${styles.btnDanger}`}
              >
                حذف
              </button>
              <button
                className={`${styles.btnModal} ${styles.btnGhost}`}
                onClick={() => setConfirmDelete(null)}
              >
                لغو
              </button>
            </div>
          </div>
        </div>
      )}

      <table className={styles.table}>
        <thead>
          <tr>
            <th>نام کالا</th>
            <th>موجودی</th>
            <th>قیمت</th>
            <th>تغییرات</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan="4" className={styles.muted}>
                محصولی پیدا نشد
              </td>
            </tr>
          ) : (
            items.map((p) => (
              <tr key={p.id ?? p.productId}>
                <td>{p.name}</td>
                <td>{p.inventory}</td>
                <td>{p.price} هزار تومان </td>
                <td>
                  <button
                    className={styles.btnEdit}
                    onClick={() => {
                      setCurrent(p);
                      setShowEdit(true);
                    }}
                  >
                    <BiEdit />
                  </button>
                  <button
                    className={styles.btnDelete}
                    type="button"
                    onClick={() => setConfirmDelete(p)}
                  >
                    <BiTrash />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div className={styles.pagination}>
        {page > 1 && (
          <button
            type="button"
            className={styles.pageBtn}
            onClick={() => setPage(page - 1)}
          >
            {page - 1}
          </button>
        )}

        <button type="button" className={`${styles.pageBtn} ${styles.active}`}>
          {page}
        </button>

        <button type="button" className={`${styles.pageBtn}`}>
          2
        </button>

        {page < totalPages && (
          <button
            type="button"
            className={styles.pageBtn}
            onClick={() => setPage(page + 1)}
          >
            {page + 1}
          </button>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
