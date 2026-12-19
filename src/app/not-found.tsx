import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";

export default function NotFound(){
    return(
        <>
            <NavBar/>
            <div>
                <h1> ERRO 404 </h1>
                <h2> Página não encontrada </h2>
            </div>
            <Footer/>
        </>
    )
}
