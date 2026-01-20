async function explore() {
    try {
        console.log('Checking Categories...')
        const res = await fetch('https://dummyjson.com/products/categories')
        const cats = await res.json()
        const catNames = cats.map((c) => c.name || c) // simple or object
        console.log('Categories:', catNames.join(', '))

        // Check if we can get vehicles
        const res2 = await fetch('https://dummyjson.com/products/category/vehicle')
        if (res2.ok) {
            const data = await res2.json()
            console.log('Vehicle items:', data.products.length)
            if (data.products.length > 0) console.log('Sample Img:', data.products[0].thumbnail)
        }
    } catch (e) {
        console.error(e)
    }
}
explore()
