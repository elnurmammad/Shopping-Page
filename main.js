const baseUrl = "https://dummyjson.com"
const loader = document.getElementById("loader");
const products = document.getElementById("products");
const categories = document.getElementById("categories");
const totalCount = document.getElementById("totalCount");
const paginations = document.getElementById("paginations");
const search = document.getElementById("search");
const basketBtn = document.getElementById("basketBtn");
const quickBasket = document.getElementById("quickBasket");
const cartListElem = document.getElementById("cartlist");
const countElem = document.getElementById("count");
const totalPrice = document.getElementById("totalprice");
const closeBtn = document.getElementById("closebutton")

let cartList = [];
let allData = [];
 

const getAllProducts = async () => {
    try {
        const[res1, res2, res3] = await Promise.allSettled([
            fetch(`${baseUrl}/products?limit=12&skip=0`),
            fetch(`${baseUrl}/products/categories`),
            fetch(`${baseUrl}/products?limit=194`)
        ])
        
        const[data1, data2, data3] = await Promise.allSettled([
            res1.value.json(),
            res2.value.json(),
            res3.value.json()
        ])

    renderProducts(data1.value.products);
    renderCategories(data2.value);
    allData =data3.value.products;

    totalCount.innerHTML = data1.value.total
    generatePaginations(Math.ceil(data1.value.total/12))
    
    } catch (error) {
        alert("Server Error", error.message);
        
    }
    finally {
       setTimeout(() => {
        loader.classList.add("hidden");
       
        content.classList.add("animate-fadeIn");
       }, 1000); 
    }
}

getAllProducts()

const renderProducts = (list)=> {
    products.innerHTML = ""
    list?.forEach(item => {
        products.innerHTML += `
          <div class="group relative rounded-2xl overflow-hidden 
                  bg-gradient-to-b from-blue-600/20 to-black 
                  border border-blue-500/20 
                  hover:border-blue-400/50 
                  transition duration-300 flex flex-col h-full">

        <div class="p-5 flex flex-col h-full">

          <div class="h-44 flex items-center justify-center mb-5">
            <img src="${item.thumbnail}" 
                 class="max-h-full object-contain 
                        group-hover:scale-110 transition duration-500" />
          </div>

          <h2 class="text-sm font-semibold mb-2 text-white/90">
            ${item.title}
          </h2>

          <p class="text-xs text-blue-400 mb-3 uppercase tracking-wide">
            ${item.category}
          </p>

          <div class="flex items-center justify-between mb-3">
            <span class="text-lg font-bold text-white">
              $${item.price}
            </span>

            <span class="text-xs px-2 py-1 rounded-full 
                         bg-blue-500/20 text-blue-300">
              ★ ${item.rating}
            </span>
          </div>

          <!-- Buy Button -->
          <button 
          onclick = "addToCart(${item.id})";
            class="w-full py-2 rounded-lg bg-blue-500 text-white text-sm font-medium 
                   hover:bg-blue-400 hover:shadow-[0_0_10px_rgba(59,130,246,0.5)]
                   transition duration-300 active:scale-95 cursor-pointer ">
                   
            Buy
          </button>

        </div>
      </div>

        `
    });
}

const renderCategories = (list) => {
  list?.forEach((item) => {
    categories.innerHTML += `
      <button
      onclick = "getCategoryProducts('${item.url}')"
      class="category-btn px-4 py-2 rounded-full text-sm
                     bg-white/5 hover:bg-blue-500/20
                     border border-white/10 hover:border-blue-400/40
                     transition duration-200
                     text-white/80 hover:text-white cursor-pointer"
              data-slug="${item.slug}">
        ${item.name}
      </button>
    `})
};

const renderCardList = (list=cartList) => {
    cartListElem.innerHTML = "";
    list.forEach(product => {
        cartListElem.innerHTML+= `
       <!-- ITEM -->
<div class="flex items-center gap-4 p-4 rounded-xl
            bg-blue-50 border border-blue-100
            hover:shadow-md hover:border-blue-300 transition">

  <!-- IMAGE -->
  <div class="w-16 h-16 flex items-center justify-center rounded-lg
              bg-white border border-blue-100">
    <img src="${product.thumbnail}"
         class="max-h-full object-contain" />
  </div>

  <!-- INFO -->
  <div class="flex-1 relative pr-12">

    <!-- TRASH -->
    <button 
      onclick="removeFromCartList(${product.id})"
      class="absolute top-0 right-0 p-1.5 rounded-lg
             bg-white border border-blue-100
             text-gray-400 hover:text-red-500
             hover:bg-red-50 hover:border-red-200
             transition shadow-sm cursor-pointer">

      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
        viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10 11v6"/>
        <path d="M14 11v6"/>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>
        <path d="M3 6h18"/>
        <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
      </svg>
    </button>

    <h3 class="text-sm font-medium text-gray-800 line-clamp-1">
      ${product.title}
    </h3>

    <p class="text-xs text-blue-500 mb-1">
      ${product.category}
    </p>

    <p class="text-sm font-semibold text-blue-600">
      $ ${(product.price * product.count).toFixed(2)}
    </p>

  </div>

  <!-- COUNT (FIXED UI) -->
  <div class="flex items-center bg-white border border-blue-100
              rounded-xl overflow-hidden shadow-sm">

    <button 
      onclick="decreaseCount(${product.id})"
      class="w-8 h-8 flex items-center justify-center
             text-gray-500 hover:bg-red-100 hover:text-red-500
             transition active:scale-90 cursor-pointer">
      −
    </button>

    <span class="px-3 text-sm font-medium text-gray-800">
      ${product.count}
    </span>

    <button
      onclick="increaseCount(${product.id})"
      class="w-8 h-8 flex items-center justify-center
             text-gray-500 hover:bg-green-100 hover:text-green-500
             transition active:scale-90 cursor-pointer">
      +
    </button>

  </div>

</div>
        `
    })
 renderCountElem() 
 totalPrice.innerHTML = "$" + cartList.reduce((acc, item) => acc + (item.price * item.count), 0).toFixed(2);

}

const renderCountElem = () => {
if (!cartList.length) {
    countElem.classList.add("hidden")
}
else { 
    countElem.classList.remove("hidden")
}

    countElem.innerHTML = cartList.reduce((acc, item)=> acc+item.count, 0)
}

renderCountElem();
  
const getCategoryProducts = async(url)=> {
    loader.classList.remove("hidden");
    try {
        const data = await ( await fetch(`${url}?limit=12`)).json()
        renderProducts(data.products);
        totalCount.innerHTML = data.total
        generatePaginations(Math.ceil(data.total/12))
    } catch (error) {
        alert("Server Error")
        
    }

     finally {
        loader.classList.add("hidden")

}
}

const generatePaginations = (pagesCount) => {
  paginations.innerHTML = "";

 if (pagesCount>1) {
     for (let i = 1; i <= pagesCount; i++) {
    paginations.innerHTML += `
      <button onclick="getPage(${i})"
        class="px-4 py-2 rounded-xl text-sm
        bg-white/5 hover:bg-blue-500/20
        border border-white/10 hover:border-blue-400/40
        text-white/70 hover:text-white
        transition duration-200 cursor-pointer">
        ${i}
      </button>
    `;
  }
 }
};

const getPage = async(pageNum)=> {

    loader.classList.remove("hidden");
try {
    let skip = (pageNum - 1) * 12;
    const data =await(await fetch(`${baseUrl}/products?limit=12&skip=${skip}`)) .json()
    renderProducts(data.products)

    
} catch (error) {
    alert("Server Error")
    
}

finally{
    loader.classList.add("hidden");

}
}

search.addEventListener("input", ()=> {
    let value  = search.value.toLowerCase().trim()
    const filteredList = allData.filter(product => product.title.toLowerCase().includes(value))
    renderProducts(filteredList);
     
})

const getAllDataFetch = async () => {
    const data = await( await fetch(`${baseUrl}/products?limit=194`)).json();
    return data.products
}

basketBtn.addEventListener("click", (e)=> {
    quickBasket.classList.remove("hidden");
})

quickBasket.addEventListener("click", (e)=> {
    if (e.target === quickBasket ) {
        quickBasket.classList.add("hidden");
        document.body.style.overflowY = "auto"
        
    }
})

const addToCart = (id)=> {
const productInCartList = cartList.find(pro=> pro.id ===id)
if(productInCartList){
    productInCartList.count++
}
else {
const foundPro = allData.find(pro => pro.id===id);
cartList.push({...foundPro, 
    count:1});
}

renderCardList();
}

const decreaseCount = (id) => {
    const product = cartList.find(pro => pro.id ===id)
    if (product.count!==1) {
        product.count--
    }
    else {
        this.disabled= true;
    }
    renderCardList()

}
const increaseCount = (id) => {
    const product = cartList.find(pro => pro.id ===id)
    product.count++
    renderCardList()

}

const removeFromCartList = (id) => {
   cartList = cartList.filter(pro => pro.id !==id)
    renderCardList()

}

closeBtn.addEventListener("click", ()=> {
  quickBasket.classList.add("hidden");
  document.body.style.overflowY = "auto";
})