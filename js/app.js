
// ======================================
// IMPORTAR FIREBASE
// ======================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signInAnonymously,
    GoogleAuthProvider,
    FacebookAuthProvider,
    signInWithPopup,
    signOut,
    onAuthStateChanged,
    RecaptchaVerifier,
    signInWithPhoneNumber,
    setLanguageCode
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";


// ======================================
// CONFIGURACION DE FIREBASE
// ======================================

const firebaseConfig = {
    apiKey: "AIzaSyATR5traYYyi-i6A5A592rveXFM0lP8Two",
    authDomain: "login-9fea7.firebaseapp.com",
    projectId: "login-9fea7",
    storageBucket: "login-9fea7.firebasestorage.app",
    messagingSenderId: "557289586887",
    appId: "1:557289586887:web:cafb9c8782be5fd1b3fee2",
    measurementId: "G-Q81M49XQBH"
};


// ======================================
// INICIALIZAR FIREBASE
// ======================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

setLanguageCode(auth, "es");


// PROVEEDORES
const proveedorGoogle = new GoogleAuthProvider();
const proveedorFacebook = new FacebookAuthProvider();


// ======================================
// ELEMENTOS HTML
// ======================================

const pantallaLogin = document.getElementById("pantallaLogin");
const pantallaBienvenida = document.getElementById("pantallaBienvenida");

const formLogin = document.getElementById("formLogin");

const email = document.getElementById("email");
const password = document.getElementById("password");
const telefono = document.getElementById("telefono");

const mensaje = document.getElementById("mensaje");

const nombreUsuario = document.getElementById("nombreUsuario");
const correoUsuario = document.getElementById("correoUsuario");

const btnRegistro = document.getElementById("btnRegistro");
const btnInvitado = document.getElementById("btnInvitado");
const btnGoogle = document.getElementById("btnGoogle");
const btnFacebook = document.getElementById("btnFacebook");
const btnSMS = document.getElementById("btnSMS");
const btnCerrarSesion = document.getElementById("btnCerrarSesion");


// ======================================
// MOSTRAR MENSAJES
// ======================================

function mostrarMensaje(texto, error = false) {
    mensaje.textContent = texto;
    mensaje.style.color = error ? "red" : "green";
}


// ======================================
// TRADUCIR ERRORES
// ======================================

function obtenerError(error) {

    const errores = {
        "auth/invalid-email": "El correo no es válido.",
        "auth/user-not-found": "El usuario no existe.",
        "auth/wrong-password": "Contraseña incorrecta.",
        "auth/invalid-credential": "Correo o contraseña incorrectos.",
        "auth/email-already-in-use": "Este correo ya está registrado.",
        "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
        "auth/popup-closed-by-user": "Se cerró la ventana de inicio de sesión.",
        "auth/popup-blocked": "El navegador bloqueó la ventana emergente.",
        "auth/account-exists-with-different-credential": "Esta cuenta ya utiliza otro método de acceso.",
        "auth/invalid-phone-number": "El número de teléfono no es válido.",
        "auth/invalid-verification-code": "El código SMS es incorrecto.",
        "auth/code-expired": "El código SMS ha caducado.",
        "auth/too-many-requests": "Demasiados intentos. Intenta más tarde.",
        "auth/operation-not-allowed": "Este método de acceso no está habilitado en Firebase.",
        "auth/unauthorized-domain": "Este dominio no está autorizado en Firebase."
    };

    return errores[error.code] || error.message;
}


// ======================================
// MOSTRAR PANTALLA DE BIENVENIDA
// ======================================

function mostrarBienvenida(usuario) {

    pantallaLogin.hidden = true;
    pantallaBienvenida.hidden = false;

    nombreUsuario.textContent =
        usuario.displayName ||
        (usuario.isAnonymous ? "Invitado" : usuario.email?.split("@")[0]) ||
        "Usuario";

    correoUsuario.textContent =
        usuario.email || "Sesión de invitado";

}


// ======================================
// INICIAR SESION CON CORREO
// ======================================

formLogin.addEventListener("submit", async (e) => {

    e.preventDefault();

    try {

        const resultado = await signInWithEmailAndPassword(
            auth,
            email.value.trim(),
            password.value
        );

        console.log("Usuario:", resultado.user.uid);

        mostrarMensaje("Sesión iniciada correctamente.");

    } catch (error) {

        mostrarMensaje(obtenerError(error), true);

    }

});


// ======================================
// REGISTRAR NUEVO USUARIO
// ======================================

btnRegistro.addEventListener("click", async (e) => {

    e.preventDefault();

    try {

        if (!email.value.trim() || !password.value) {
            mostrarMensaje("Ingresa tu correo y contraseña.", true);
            return;
        }

        const resultado = await createUserWithEmailAndPassword(
            auth,
            email.value.trim(),
            password.value
        );

        console.log("Usuario registrado:", resultado.user.uid);

        mostrarMensaje("¡Cuenta creada correctamente!");

    } catch (error) {

        mostrarMensaje(obtenerError(error), true);

    }

});


// ======================================
// ENTRAR COMO INVITADO
// ======================================

btnInvitado.addEventListener("click", async () => {

    try {

        const resultado = await signInAnonymously(auth);

        console.log("Invitado:", resultado.user.uid);

    } catch (error) {

        mostrarMensaje(obtenerError(error), true);

    }

});


// ======================================
// INICIAR SESION CON GOOGLE
// ======================================

btnGoogle.addEventListener("click", async () => {

    try {

        const resultado = await signInWithPopup(
            auth,
            proveedorGoogle
        );

        console.log("Google:", resultado.user.displayName);

    } catch (error) {

        mostrarMensaje(obtenerError(error), true);

    }

});


// ======================================
// INICIAR SESION CON FACEBOOK
// ======================================

btnFacebook.addEventListener("click", async () => {

    try {

        const resultado = await signInWithPopup(
            auth,
            proveedorFacebook
        );

        console.log("Facebook:", resultado.user.displayName);

    } catch (error) {

        mostrarMensaje(obtenerError(error), true);

    }

});


// ======================================
// INICIAR SESION CON TELEFONO
// ======================================

let confirmacionSMS = null;
let verificador = null;

btnSMS.addEventListener("click", async () => {

    try {

        if (!telefono.value.trim()) {
            mostrarMensaje("Ingresa tu número de teléfono.", true);
            return;
        }

        if (!verificador) {

            verificador = new RecaptchaVerifier(
                auth,
                "recaptcha-container",
                {
                    size: "normal"
                }
            );

            await verificador.render();

        }

        confirmacionSMS = await signInWithPhoneNumber(
            auth,
            telefono.value.trim(),
            verificador
        );

        const codigo = prompt(
            "Ingresa el código de verificación que recibiste por SMS:"
        );

        if (!codigo) {
            mostrarMensaje("Verificación cancelada.", true);
            return;
        }

        const resultado = await confirmacionSMS.confirm(codigo.trim());

        console.log("Teléfono verificado:", resultado.user.uid);

        mostrarMensaje("Teléfono verificado correctamente.");

    } catch (error) {

        mostrarMensaje(obtenerError(error), true);

        if (verificador) {
            verificador.clear();
            verificador = null;
        }

    }

});


// ======================================
// CERRAR SESION
// ======================================

btnCerrarSesion.addEventListener("click", async () => {

    try {

        await signOut(auth);

        email.value = "";
        password.value = "";
        telefono.value = "";

        mostrarMensaje("Sesión cerrada correctamente.");

    } catch (error) {

        console.error(error);
        alert(obtenerError(error));

    }

});


// ======================================
// DETECTAR ESTADO DE SESION
// ======================================

onAuthStateChanged(auth, (usuario) => {

    if (usuario) {

        mostrarBienvenida(usuario);

        console.log("Sesión activa:", usuario.uid);

    } else {

        pantallaLogin.hidden = false;
        pantallaBienvenida.hidden = true;

        console.log("No hay sesión iniciada.");

    }

});
