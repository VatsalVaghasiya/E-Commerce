import React, { useEffect, useState } from "react";
import Product from "./Product";
import Header from "./Header";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [product, setProduct] = useState([]);
  const categories = ["All", "Shoes", "Electronics", "Clothes", "Bags", "Sports","Accessories"];

  const url = "http://localhost:3000/products";
  useEffect(() => {
    getData();
  }, []);

  async function getData() {
    const res = await fetch(url);
    const response = await res.json();
    setProducts(response);
    setProduct(response);
  }

  function filterItems(items){
    if(items === 'All'){
      setProducts(product)
    }
    else{
      const category = product.filter(item => item.category === items)
      setProducts(category)
    }
  }

  return (
    <>
          <Header />
    <div className="home max-w-7xl mx-auto p-6">
      <div className="container my-3">
        <div className="row g-3 justify-content-center">
          {categories.map((item, index) => (
            <div key={index} className="col-6 col-sm-4 col-md-3 col-lg-2" onClick={()=>filterItems(item)}>
              <div
                className="border rounded text-center py-3 h-100 d-flex align-items-center justify-content-center category-card"
                style={{ cursor: "pointer" }}
              >
                <h5 className="m-0" >{item}</h5>
              </div>
            </div>
          ))}
        </div>
      </div>

      <h1 className="text-3xl font-semibold mb-8 text-center">
        Featured Products
      </h1>
      <div className="product-grid grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
        {products.map((p) => (
          <Product key={p.id} product={p} />
        ))}
      </div>
    </div>
    </>
  );
};

export default Home;
